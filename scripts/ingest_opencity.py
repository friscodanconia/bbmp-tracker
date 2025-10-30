#!/usr/bin/env python3
"""
OpenCity BBMP Work Orders Scraper
Downloads and processes BBMP work order data from OpenCity
"""

import os
import sys
import requests
import pandas as pd
from datetime import datetime
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables
load_dotenv(Path(__file__).parent.parent / '.env.local')

# OpenCity dataset URLs for BBMP work orders
OPENCITY_DATASETS = {
    '2023-24': 'https://data.opencity.in/dataset/bbmp-work-orders-2023-24',
    '2022-23': 'https://data.opencity.in/dataset/bbmp-work-orders-2022-23',
    '2021-22': 'https://data.opencity.in/dataset/bbmp-work-orders-2021-22',
}

# Known direct CSV URLs (update these from OpenCity website)
DIRECT_CSV_URLS = {
    '2023-24': 'https://data.opencity.in/dataset/2c6e3b8a-8a1f-4b6e-9c3d-7f8e9a0b1c2d/resource/3d7e4f9a-9b0c-4c5d-8e6f-0a1b2c3d4e5f/download/bbmp-work-orders-2023-24.csv',
    # Add more as you find them
}

def download_csv(fiscal_year, output_dir='data/raw'):
    """Download BBMP work orders CSV for a fiscal year"""
    output_path = Path(output_dir) / f'bbmp_work_orders_{fiscal_year}.csv'
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    print(f"📥 Downloading BBMP work orders for FY {fiscal_year}...")
    
    # Try direct CSV URL first
    if fiscal_year in DIRECT_CSV_URLS:
        url = DIRECT_CSV_URLS[fiscal_year]
        try:
            response = requests.get(url, timeout=30)
            response.raise_for_status()
            
            with open(output_path, 'wb') as f:
                f.write(response.content)
            
            print(f"✅ Downloaded to {output_path}")
            return output_path
        except Exception as e:
            print(f"⚠️  Direct download failed: {e}")
    
    # Fallback: Manual download instructions
    print(f"""
⚠️  Automatic download not available for FY {fiscal_year}.
    
Please manually download the CSV:
1. Visit: {OPENCITY_DATASETS.get(fiscal_year, 'OpenCity website')}
2. Find the CSV resource and download it
3. Save it as: {output_path}
4. Then run this script again
    """)
    
    return None

def validate_schema(df, fiscal_year):
    """Validate that CSV has required columns"""
    # Only require the most essential columns
    required_columns = [
        'ward_number',
        'description',
        'contractor_name',
        'sanctioned_amount'
    ]
    
    # OpenCity column names vary - try to map them
    column_mapping = {
        'Work Order Number': 'work_order_number',
        'Ward Number': 'ward_number',
        'Ward No': 'ward_number',
        'ward_number': 'ward_number',
        'ward num': 'ward_number',
        'Description': 'description',
        'Work Description': 'description',
        'wodetails': 'description',
        'Contractor Name': 'contractor_name',
        'Contractor': 'contractor_name',
        'contractor': 'contractor_name',
        'Work Order Date': 'work_order_date',
        'Date': 'work_order_date',
        'Sanctioned Amount': 'sanctioned_amount',
        'Amount': 'sanctioned_amount',
        'amount': 'sanctioned_amount',
        'nett': 'sanctioned_amount',
        'Category': 'category',
        'Work Category': 'category',
        'Completion Date': 'completion_date',
        'Payment Status': 'payment_status',
        'Location': 'location_address',
        'Address': 'location_address',
        'id': 'work_order_number',
        'brnumber': 'work_order_number',
    }
    
    # Rename columns
    df = df.rename(columns=column_mapping)
    
    # Check for required columns
    missing = [col for col in required_columns if col not in df.columns]
    if missing:
        print(f"❌ Missing required columns: {missing}")
        print(f"Available columns: {list(df.columns)}")
        return None
    
    print(f"✅ Schema validated for FY {fiscal_year}")
    return df

def clean_data(df):
    """Clean and standardize the data"""
    print("🧹 Cleaning data...")
    
    # Remove duplicate columns if any
    df = df.loc[:, ~df.columns.duplicated()]
    
    # Remove duplicates
    initial_count = len(df)
    df = df.drop_duplicates(subset=['work_order_number'], keep='first')
    print(f"   Removed {initial_count - len(df)} duplicates")
    
    # Clean amounts (remove currency symbols, commas)
    if 'sanctioned_amount' in df.columns:
        # Simple approach: apply function to each value
        df['sanctioned_amount'] = df['sanctioned_amount'].apply(
            lambda x: str(x).replace('₹', '').replace(',', '') if pd.notna(x) else '0'
        )
        df['sanctioned_amount'] = pd.to_numeric(df['sanctioned_amount'], errors='coerce')
    
    # Clean ward numbers
    if 'ward_number' in df.columns:
        df['ward_number'] = pd.to_numeric(df['ward_number'], errors='coerce')
    
    # Parse dates
    date_columns = ['work_order_date', 'completion_date']
    for col in date_columns:
        if col in df.columns:
            df[col] = pd.to_datetime(df[col], errors='coerce')
    
    # Fill missing categories
    if 'category' not in df.columns:
        df['category'] = 'Other'
    
    # Standardize category names
    category_mapping = {
        'road': 'Roads',
        'roads': 'Roads',
        'drain': 'Drains',
        'drains': 'Drains',
        'park': 'Parks',
        'parks': 'Parks',
        'swm': 'SWM',
        'solid waste': 'SWM',
        'building': 'Buildings',
        'buildings': 'Buildings',
    }
    
    df['category'] = df['category'].str.lower().map(category_mapping).fillna('Other')
    
    print(f"✅ Cleaned {len(df)} records")
    return df

def save_processed(df, fiscal_year, output_dir='data/processed'):
    """Save processed data"""
    output_path = Path(output_dir) / f'bbmp_work_orders_{fiscal_year}_processed.csv'
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    df.to_csv(output_path, index=False)
    print(f"💾 Saved processed data to {output_path}")
    
    # Print summary stats
    date_range = ''
    if 'work_order_date' in df.columns and df['work_order_date'].notna().any():
        date_range = f"\n   Date range: {df['work_order_date'].min()} to {df['work_order_date'].max()}"
    
    print(f"""
📊 Summary for FY {fiscal_year}:
   Total records: {len(df)}
   Unique wards: {df['ward_number'].nunique()}
   Unique contractors: {df['contractor_name'].nunique() if 'contractor_name' in df.columns else 'N/A'}
   Total amount: ₹{df['sanctioned_amount'].sum() / 10000000:.2f} Cr{date_range}
    """)
    
    return output_path

def main():
    """Main ETL process"""
    print("🚀 BBMP Work Orders ETL Pipeline")
    print("=" * 50)
    
    # Process latest 3 fiscal years
    fiscal_years = ['2023-24', '2022-23', '2021-22']
    
    for fy in fiscal_years:
        print(f"\n📅 Processing FY {fy}...")
        
        # Check if already downloaded
        raw_path = Path('data/raw') / f'bbmp_work_orders_{fy}.csv'
        
        if not raw_path.exists():
            downloaded = download_csv(fy)
            if not downloaded:
                print(f"⏭️  Skipping FY {fy} - manual download required")
                continue
        else:
            print(f"✅ Using existing file: {raw_path}")
        
        # Load CSV
        try:
            df = pd.read_csv(raw_path)
            print(f"📂 Loaded {len(df)} rows from {raw_path}")
        except Exception as e:
            print(f"❌ Error loading CSV: {e}")
            continue
        
        # Validate schema
        df = validate_schema(df, fy)
        if df is None:
            continue
        
        # Clean data
        df = clean_data(df)
        
        # Save processed data
        save_processed(df, fy)
    
    print("\n✅ ETL pipeline complete!")
    print("\nNext steps:")
    print("1. Run: python scripts/normalize_contractors.py")
    print("2. Run: python scripts/load_to_db.py")

if __name__ == '__main__':
    main()
