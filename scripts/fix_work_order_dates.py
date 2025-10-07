#!/usr/bin/env python3
"""
Extract actual work order dates from source CSVs and update database
"""

import os
import sys
import pandas as pd
import psycopg2
import re
from datetime import datetime
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables
load_dotenv(Path(__file__).parent.parent / '.env.local')

DATABASE_URL = os.getenv('DATABASE_URL')

def extract_date_from_brnumber(brnumber):
    """Extract date from brnumber field like 'BR - 000186 / 26-Dec-2022CBR - / Rtgs - 001514 / 01-Apr-2023'"""
    if not brnumber or pd.isna(brnumber):
        return None
    
    # Pattern to match dates like "01-Apr-2023"
    date_match = re.search(r'(\d{2}-[A-Za-z]{3}-\d{4})', str(brnumber))
    if date_match:
        date_str = date_match.group(1)
        try:
            return datetime.strptime(date_str, '%d-%b-%Y').date()
        except:
            return None
    return None

def process_csv_file(file_path):
    """Process a CSV file and extract work order dates"""
    print(f"\n📄 Processing {file_path.name}...")
    
    df = pd.read_csv(file_path)
    
    # Extract dates from brnumber field
    df['extracted_date'] = df['brnumber'].apply(extract_date_from_brnumber)
    
    # Count how many dates we found
    dates_found = df['extracted_date'].notna().sum()
    total_rows = len(df)
    
    print(f"   ✅ Found dates for {dates_found}/{total_rows} work orders ({dates_found/total_rows*100:.1f}%)")
    
    # Create mapping: work_order_id -> date
    # The work order ID is in the 'id' column
    date_mapping = {}
    for _, row in df.iterrows():
        if pd.notna(row['extracted_date']) and pd.notna(row.get('id')):
            # The work order number is the 'id' from the CSV
            date_mapping[str(row['id'])] = row['extracted_date']
    
    return date_mapping

def update_database(date_mapping):
    """Update work order dates in database"""
    print(f"\n💾 Updating {len(date_mapping)} work orders in database...")
    
    conn = psycopg2.connect(DATABASE_URL)
    cursor = conn.cursor()
    
    # Update work orders
    updated = 0
    not_found = 0
    
    for work_order_number, work_date in date_mapping.items():
        cursor.execute("""
            UPDATE work_orders 
            SET work_order_date = %s 
            WHERE work_order_number = %s
        """, (work_date, work_order_number))
        
        if cursor.rowcount > 0:
            updated += 1
        else:
            not_found += 1
    
    conn.commit()
    
    print(f"   ✅ Updated {updated} work orders")
    if not_found > 0:
        print(f"   ⚠️  Could not find {not_found} work orders in database")
    
    # Show date distribution
    cursor.execute("""
        SELECT 
            DATE_TRUNC('month', work_order_date) as month,
            COUNT(*) as count
        FROM work_orders
        WHERE work_order_date IS NOT NULL
        GROUP BY month
        ORDER BY month DESC
        LIMIT 10
    """)
    
    print(f"\n📊 Top 10 months by work order count:")
    for row in cursor.fetchall():
        month = row[0].strftime('%Y-%m')
        count = row[1]
        print(f"   {month}: {count} work orders")
    
    cursor.close()
    conn.close()

def main():
    """Extract dates from source CSVs and update database"""
    print("🔧 Fixing Work Order Dates")
    print("=" * 50)
    
    raw_dir = Path('data/raw')
    csv_files = [
        raw_dir / 'bbmp_work_orders_2022-23.csv',
        raw_dir / 'bbmp_work_orders_2023-24.csv'
    ]
    
    all_dates = {}
    
    for csv_file in csv_files:
        if not csv_file.exists():
            print(f"⚠️  File not found: {csv_file}")
            continue
        
        date_mapping = process_csv_file(csv_file)
        all_dates.update(date_mapping)
    
    if all_dates:
        update_database(all_dates)
        print(f"\n✅ Successfully updated work order dates!")
    else:
        print(f"\n❌ No dates extracted from CSV files")

if __name__ == '__main__':
    main()

