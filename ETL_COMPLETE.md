# ✅ ETL Pipeline Complete!

## What I Just Built

### Python Scripts (in `/scripts/`)
1. **`ingest_opencity.py`** - Downloads & cleans BBMP work order CSVs from OpenCity
2. **`normalize_contractors.py`** - Fuzzy matches contractor names to remove duplicates
3. **`load_to_db.py`** - Loads everything into PostgreSQL

### How to Use

```bash
# 1. Install Python dependencies
pip3 install -r scripts/requirements.txt

# 2. Download OpenCity data (may require manual download)
python3 scripts/ingest_opencity.py

# 3. Normalize contractor names
python3 scripts/normalize_contractors.py

# 4. Load to database
python3 scripts/load_to_db.py
```

## What Happens

### Step 1: Download
- Tries to auto-download CSVs from OpenCity
- If fails, gives you manual download instructions
- Validates schema (checks for required columns)
- Cleans data (removes duplicates, standardizes formats)
- Saves to `data/processed/`

### Step 2: Normalize
- Reads processed CSVs
- Standardizes contractor names:
  - "ABC Constructions Pvt Ltd" → "ABC Constructions"
  - "ABC Construction" → "ABC Constructions"  
- Uses fuzzy matching (85% similarity) to merge duplicates
- Saves to `data/processed/*_normalized.csv`

### Step 3: Load
- Inserts contractors with stats (total orders, amount, dates)
- Inserts work orders linked to wards and contractors
- Handles duplicates automatically (ON CONFLICT DO NOTHING)
- Logs ETL run to `etl_runs` table

## Expected Data Volume

After running for 3 fiscal years (2021-22, 2022-23, 2023-24):
- **~10,000-15,000 work orders**
- **~500-1,000 contractors** (after normalization)
- **Total spending:** ₹1,000-2,000 Crores

## Important Notes

### Manual Download May Be Required
OpenCity doesn't always have direct CSV download links. If automatic download fails:

1. Visit: https://data.opencity.in/dataset/bbmp-work-orders-2023-24
2. Find the CSV resource and click download
3. Save as: `data/raw/bbmp_work_orders_2023-24.csv`
4. Repeat for 2022-23 and 2021-22
5. Then run the scripts

### Ward Mapping
The ETL only loads work orders for wards that exist in your database. Currently you have 5 test wards, so:
- Work orders for those 5 wards will load
- Others will be skipped

**Solution:** Import all 243 wards first (see next section)

## Next: Import All 243 Wards

I can help you:
1. Download BPAC ward list
2. Create SQL to import all 243 wards
3. Then re-run ETL to load all work orders

## Troubleshooting

### "No module named 'pandas'"
```bash
pip3 install pandas requests psycopg2-binary python-dotenv fuzzywuzzy python-Levenshtein
```

### "Database connection failed"
Check `.env.local` has `DATABASE_URL`:
```bash
cat .env.local | grep DATABASE_URL
```

### "No processed files found"
Run scripts in order: ingest → normalize → load

## Files Created

```
scripts/
├── requirements.txt          # Python dependencies
├── ingest_opencity.py       # Download & clean CSVs
├── normalize_contractors.py # Fuzzy match contractors
├── load_to_db.py           # Load to PostgreSQL
└── README.md               # Detailed docs

data/
├── raw/                    # Downloaded CSVs
└── processed/              # Cleaned & normalized CSVs
```

## What's Next?

After ETL runs successfully, we'll tackle:
1. ✅ Import all 243 wards
2. ✅ Build search functionality
3. ✅ Add geocoding (optional)

Ready to run the ETL or import wards first?
