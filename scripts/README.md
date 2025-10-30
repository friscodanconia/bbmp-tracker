# ETL Pipeline - BBMP Work Orders

This directory contains Python scripts to download, clean, and load BBMP work order data from OpenCity into your PostgreSQL database.

## Quick Start

### 1. Install Python Dependencies

```bash
cd "/Users/Soumyo/Documents/BBMP Tracker"
pip3 install -r scripts/requirements.txt
```

### 2. Download OpenCity Data

**Option A: Automatic (if URLs work)**
```bash
python3 scripts/ingest_opencity.py
```

**Option B: Manual Download**
1. Visit https://data.opencity.in/dataset/bbmp-work-orders-2023-24
2. Download the CSV file
3. Save as `data/raw/bbmp_work_orders_2023-24.csv`
4. Repeat for 2022-23 and 2021-22

### 3. Normalize Contractor Names

```bash
python3 scripts/normalize_contractors.py
```

This uses fuzzy matching to merge duplicate contractor names like:
- "ABC Constructions Pvt Ltd" → "ABC Constructions"
- "ABC Construction" → "ABC Constructions"

### 4. Load to Database

```bash
python3 scripts/load_to_db.py
```

This imports all work orders and contractors into your Postgres database.

## What Each Script Does

### `ingest_opencity.py`
- Downloads BBMP work order CSVs from OpenCity
- Validates schema (checks for required columns)
- Cleans data (removes duplicates, standardizes formats)
- Saves to `data/processed/`

**Output:** `data/processed/bbmp_work_orders_YYYY-YY_processed.csv`

### `normalize_contractors.py`
- Reads processed CSVs
- Standardizes contractor names (removes "Pvt Ltd", punctuation, etc.)
- Uses fuzzy matching (85% similarity threshold) to merge duplicates
- Adds `contractor_canonical` column

**Output:** `data/processed/bbmp_work_orders_YYYY-YY_normalized.csv`

### `load_to_db.py`
- Connects to PostgreSQL using `DATABASE_URL` from `.env.local`
- Inserts contractors with aggregated stats
- Inserts work orders linked to wards and contractors
- Logs ETL run to `etl_runs` table

**Output:** Data in your database tables

## Data Flow

```
OpenCity CSV
    ↓
ingest_opencity.py → data/raw/*.csv
    ↓
validate & clean → data/processed/*_processed.csv
    ↓
normalize_contractors.py → data/processed/*_normalized.csv
    ↓
load_to_db.py → PostgreSQL (wards, contractors, work_orders)
```

## Troubleshooting

### "No module named 'pandas'"
```bash
pip3 install -r scripts/requirements.txt
```

### "Database connection failed"
Check that `DATABASE_URL` is set in `.env.local`:
```bash
cat .env.local | grep DATABASE_URL
```

### "No processed files found"
Run the scripts in order:
1. `ingest_opencity.py` first
2. `normalize_contractors.py` second
3. `load_to_db.py` last

### Manual Download Required
If automatic download fails, manually download CSVs from:
- https://data.opencity.in/dataset/bbmp-work-orders-2023-24
- https://data.opencity.in/dataset/bbmp-work-orders-2022-23
- https://data.opencity.in/dataset/bbmp-work-orders-2021-22

Save them as:
- `data/raw/bbmp_work_orders_2023-24.csv`
- `data/raw/bbmp_work_orders_2022-23.csv`
- `data/raw/bbmp_work_orders_2021-22.csv`

## Expected Results

After running all scripts, you should have:
- **~10,000-15,000 work orders** (3 fiscal years)
- **~500-1,000 contractors** (normalized)
- **Data in wards:** 5 test wards (you'll need to import all 243 separately)

## Next Steps

After ETL completes:
1. Import all 243 wards (see main SETUP.md)
2. Run geocoding pipeline (optional)
3. Refresh your browser to see real data!

## Scheduled Updates

To update data quarterly:
1. Download latest CSV from OpenCity
2. Run all 3 scripts again
3. Scripts handle duplicates automatically (ON CONFLICT DO NOTHING)
