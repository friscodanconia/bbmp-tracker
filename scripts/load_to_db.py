#!/usr/bin/env python3
"""
Load processed work orders into PostgreSQL database
"""

import os
import sys
import pandas as pd
import psycopg2
from psycopg2.extras import execute_values
from pathlib import Path
from dotenv import load_dotenv
from datetime import datetime

# Load environment variables
load_dotenv(Path(__file__).parent.parent / '.env.local')

DATABASE_URL = os.getenv('DATABASE_URL')

def get_db_connection():
    """Create database connection"""
    try:
        conn = psycopg2.connect(DATABASE_URL)
        return conn
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        sys.exit(1)

def load_contractors(df, conn):
    """Load contractors into database"""
    print("👷 Loading contractors...")
    
    # Get unique contractors with stats
    agg_dict = {
        'work_order_number': 'count',
        'sanctioned_amount': 'sum',
    }
    
    # Only include dates if column exists
    if 'work_order_date' in df.columns:
        agg_dict['work_order_date'] = ['min', 'max']
    
    contractor_stats = df.groupby('contractor_canonical').agg(agg_dict).reset_index()
    
    # Set column names based on what we aggregated
    if 'work_order_date' in df.columns:
        contractor_stats.columns = [
            'canonical_name',
            'total_work_orders',
            'total_amount_received',
            'first_work_date',
            'last_work_date'
        ]
    else:
        contractor_stats.columns = [
            'canonical_name',
            'total_work_orders',
            'total_amount_received',
        ]
        # Add placeholder dates
        contractor_stats['first_work_date'] = None
        contractor_stats['last_work_date'] = None
    
    # Get name variants
    variants = df.groupby('contractor_canonical')['contractor_name'].apply(
        lambda x: list(x.unique())
    ).to_dict()
    
    contractor_stats['name_variants'] = contractor_stats['canonical_name'].map(variants)
    
    cursor = conn.cursor()
    
    # Insert contractors
    insert_query = """
        INSERT INTO contractors (
            canonical_name, name_variants, total_work_orders, 
            total_amount_received, first_work_date, last_work_date
        ) VALUES %s
        ON CONFLICT (canonical_name) DO UPDATE SET
            total_work_orders = EXCLUDED.total_work_orders,
            total_amount_received = EXCLUDED.total_amount_received,
            first_work_date = LEAST(contractors.first_work_date, EXCLUDED.first_work_date),
            last_work_date = GREATEST(contractors.last_work_date, EXCLUDED.last_work_date)
        RETURNING contractor_id, canonical_name
    """
    
    values = [
        (
            row['canonical_name'],
            row['name_variants'],
            int(row['total_work_orders']),
            float(row['total_amount_received']),
            row['first_work_date'],
            row['last_work_date']
        )
        for _, row in contractor_stats.iterrows()
    ]
    
    execute_values(cursor, insert_query, values)
    conn.commit()
    
    print(f"   ✅ Loaded {len(contractor_stats)} contractors")
    
    # Get contractor ID mapping
    cursor.execute("SELECT contractor_id, canonical_name FROM contractors")
    contractor_map = {name: id for id, name in cursor.fetchall()}
    
    cursor.close()
    return contractor_map

def load_work_orders(df, contractor_map, conn):
    """Load work orders into database"""
    print("📋 Loading work orders...")
    
    cursor = conn.cursor()
    
    # Get ward mapping (ward_number_new -> ward_uid)
    cursor.execute("SELECT ward_uid, ward_number_new FROM wards")
    ward_map = {num: uid for uid, num in cursor.fetchall()}
    
    # Prepare work order data
    work_orders = []
    skipped = 0
    
    for _, row in df.iterrows():
        ward_num = row.get('ward_number')
        if pd.isna(ward_num) or ward_num not in ward_map:
            skipped += 1
            continue
        
        contractor_id = contractor_map.get(row.get('contractor_canonical'))
        
        # Use work_order_date if available, otherwise use a placeholder
        work_date = row.get('work_order_date')
        if pd.isna(work_date) or work_date is None:
            work_date = '2023-01-01'  # Placeholder for FY 2023-24
        
        work_orders.append((
            str(row.get('work_order_number', '')),
            ward_map[ward_num],
            int(ward_num),
            str(row.get('description', '')),
            str(row.get('category', 'Other')),
            contractor_id,
            work_date,
            row.get('completion_date') if pd.notna(row.get('completion_date')) else None,
            float(row.get('sanctioned_amount', 0)),
            str(row.get('payment_status', 'Unknown')) if pd.notna(row.get('payment_status')) else 'Unknown',
            str(row.get('location_address', '')) if pd.notna(row.get('location_address')) else None,
            'Unverified'
        ))
    
    # Insert work orders
    insert_query = """
        INSERT INTO work_orders (
            work_order_number, ward_uid, ward_number_new, description, category,
            contractor_id, work_order_date, completion_date, sanctioned_amount,
            payment_status, location_address, verification_status
        ) VALUES %s
        ON CONFLICT (work_order_number) DO NOTHING
    """
    
    execute_values(cursor, insert_query, work_orders)
    conn.commit()
    
    print(f"   ✅ Loaded {len(work_orders)} work orders")
    if skipped > 0:
        print(f"   ⚠️  Skipped {skipped} orders (invalid ward numbers)")
    
    cursor.close()

def log_etl_run(fiscal_year, records_processed, records_failed, conn):
    """Log ETL run to database"""
    cursor = conn.cursor()
    
    cursor.execute("""
        INSERT INTO etl_runs (
            run_type, fiscal_year, status, records_processed, records_failed
        ) VALUES (%s, %s, %s, %s, %s)
    """, ('opencity_ingest', fiscal_year, 'completed', records_processed, records_failed))
    
    conn.commit()
    cursor.close()

def main():
    """Load all normalized data into database"""
    print("💾 Loading data to PostgreSQL")
    print("=" * 50)
    
    conn = get_db_connection()
    print("✅ Connected to database")
    
    processed_dir = Path('data/processed')
    normalized_files = list(processed_dir.glob('*_normalized.csv'))
    
    if not normalized_files:
        print("❌ No normalized files found. Run normalize_contractors.py first.")
        return
    
    total_loaded = 0
    
    for file_path in normalized_files:
        fiscal_year = file_path.stem.split('_')[3]  # Extract FY from filename
        print(f"\n📅 Processing FY {fiscal_year}...")
        
        # Load CSV
        df = pd.read_csv(file_path)
        print(f"   Loaded {len(df)} records from CSV")
        
        # Load contractors
        contractor_map = load_contractors(df, conn)
        
        # Load work orders
        load_work_orders(df, contractor_map, conn)
        
        # Log ETL run
        log_etl_run(fiscal_year, len(df), 0, conn)
        
        total_loaded += len(df)
    
    conn.close()
    
    print(f"\n✅ ETL complete! Loaded {total_loaded} total work orders")
    print("\n🎉 Your database now has real BBMP data!")
    print("   Refresh your browser to see it in action.")

if __name__ == '__main__':
    main()
