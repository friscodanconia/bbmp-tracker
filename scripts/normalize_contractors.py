#!/usr/bin/env python3
"""
Contractor Name Normalization
Standardizes contractor names using fuzzy matching
"""

import pandas as pd
import re
from fuzzywuzzy import fuzz
from pathlib import Path
from collections import defaultdict

def canonicalize_name(raw_name):
    """Standardize a contractor name"""
    if pd.isna(raw_name):
        return 'Unknown Contractor'
    
    # Convert to string and lowercase
    name = str(raw_name).lower().strip()
    
    # Remove common suffixes
    suffixes = [
        r'\bpvt\.?\s*ltd\.?',
        r'\bprivate\s+limited',
        r'\bpvt\b',
        r'\bltd\.?',
        r'\blimited\b',
        r'\bco\.?',
        r'\bcompany\b',
        r'\bconstructions?\b',
        r'\bcontractors?\b',
        r'\binfrastructure\b',
        r'\bbuilders?\b',
        r'\bengineers?\b',
    ]
    
    for suffix in suffixes:
        name = re.sub(suffix, '', name, flags=re.IGNORECASE)
    
    # Remove punctuation
    name = re.sub(r'[^\w\s]', '', name)
    
    # Remove extra whitespace
    name = ' '.join(name.split())
    
    # Capitalize words
    name = name.title()
    
    return name if name else 'Unknown Contractor'

def fuzzy_match_contractors(contractors, threshold=85):
    """Group similar contractor names using fuzzy matching"""
    print(f"🔍 Fuzzy matching {len(contractors)} unique contractors...")
    
    # Create canonical mapping
    canonical_map = {}
    variants = defaultdict(list)
    
    processed = set()
    
    for contractor in sorted(contractors):
        if contractor in processed:
            continue
        
        # This becomes the canonical name
        canonical = canonicalize_name(contractor)
        canonical_map[contractor] = canonical
        variants[canonical].append(contractor)
        processed.add(contractor)
        
        # Find similar names
        for other in contractors:
            if other in processed or other == contractor:
                continue
            
            # Calculate similarity
            similarity = fuzz.ratio(
                canonicalize_name(contractor),
                canonicalize_name(other)
            )
            
            if similarity >= threshold:
                canonical_map[other] = canonical
                variants[canonical].append(other)
                processed.add(other)
    
    print(f"✅ Reduced to {len(variants)} canonical contractors")
    print(f"   Average variants per contractor: {len(contractors) / len(variants):.1f}")
    
    return canonical_map, variants

def normalize_contractors_in_file(input_file, output_file):
    """Normalize contractors in a processed CSV file"""
    print(f"\n📂 Processing {input_file}...")
    
    # Load data
    df = pd.read_csv(input_file)
    print(f"   Loaded {len(df)} work orders")
    
    if 'contractor_name' not in df.columns:
        print("   ⚠️  No contractor_name column found")
        return
    
    # Get unique contractors
    unique_contractors = df['contractor_name'].dropna().unique()
    print(f"   Found {len(unique_contractors)} unique contractor names")
    
    # Fuzzy match
    canonical_map, variants = fuzzy_match_contractors(unique_contractors)
    
    # Apply mapping
    df['contractor_canonical'] = df['contractor_name'].map(canonical_map)
    df['contractor_canonical'] = df['contractor_canonical'].fillna('Unknown Contractor')
    
    # Save
    df.to_csv(output_file, index=False)
    print(f"   💾 Saved to {output_file}")
    
    # Print top contractors
    top_contractors = df['contractor_canonical'].value_counts().head(10)
    print(f"\n   📊 Top 10 Contractors:")
    for contractor, count in top_contractors.items():
        total_amount = df[df['contractor_canonical'] == contractor]['sanctioned_amount'].sum()
        print(f"      {contractor}: {count} orders, ₹{total_amount/10000000:.2f} Cr")
    
    return df

def main():
    """Process all fiscal years"""
    print("🔧 Contractor Normalization Pipeline")
    print("=" * 50)
    
    processed_dir = Path('data/processed')
    
    # Find all processed files
    processed_files = list(processed_dir.glob('*_processed.csv'))
    
    if not processed_files:
        print("❌ No processed files found. Run ingest_opencity.py first.")
        return
    
    for input_file in processed_files:
        output_file = input_file.parent / input_file.name.replace('_processed.csv', '_normalized.csv')
        normalize_contractors_in_file(input_file, output_file)
    
    print("\n✅ Contractor normalization complete!")
    print("\nNext step: python scripts/load_to_db.py")

if __name__ == '__main__':
    main()
