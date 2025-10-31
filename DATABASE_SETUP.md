# Database Setup Guide - DATABASE_URL Configuration

## Overview

This project uses **PostgreSQL** database (recommended: **Supabase**) for storing BBMP work orders, wards, contractors, and related data.

## Quick Setup Options

### Option 1: Supabase (Recommended) ⭐

**Why Supabase?**
- Free tier available
- Includes PostGIS extension (for spatial data)
- Easy to set up
- Transaction Pooler for better connection handling

#### Steps:

1. **Create a Supabase Account**
   - Go to https://supabase.com
   - Sign up for free account
   - Create a new project

2. **Get Your Database URL**
   - In Supabase dashboard, go to **Settings** → **Database**
   - Find **Connection string** section
   - Copy the **"Transaction Pooler"** connection string (recommended for serverless)
   - Or use the **"Session"** connection string

   **Transaction Pooler** (recommended format):
   ```
   postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
   ```

   **Session** format:
   ```
   postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
   ```

3. **Add to .env.local**
   ```bash
   # Create .env.local file in project root
   DATABASE_URL=postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
   ```

   **Important:** Replace:
   - `[PROJECT-REF]` - Your Supabase project reference ID
   - `[YOUR-PASSWORD]` - Your database password (set when creating project)
   - `[REGION]` - Your Supabase region (e.g., `ap-southeast-1`)

4. **Enable PostGIS Extension** (for spatial features)
   - In Supabase dashboard, go to **SQL Editor**
   - Run: `CREATE EXTENSION IF NOT EXISTS postgis;`

---

### Option 2: Local PostgreSQL

If you prefer to run PostgreSQL locally:

1. **Install PostgreSQL**
   ```bash
   # macOS (using Homebrew)
   brew install postgresql@15
   brew services start postgresql@15

   # Ubuntu/Debian
   sudo apt-get install postgresql postgresql-contrib

   # Windows
   # Download from https://www.postgresql.org/download/windows/
   ```

2. **Create Database**
   ```bash
   # Connect to PostgreSQL
   psql postgres

   # Create database
   CREATE DATABASE bbmp_tracker;

   # Create user (optional)
   CREATE USER bbmp_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE bbmp_tracker TO bbmp_user;
   ```

3. **Enable PostGIS Extension**
   ```bash
   # Connect to your database
   psql bbmp_tracker

   # Install PostGIS
   CREATE EXTENSION IF NOT EXISTS postgis;
   ```

4. **Add to .env.local**
   ```bash
   DATABASE_URL=postgresql://bbmp_user:your_password@localhost:5432/bbmp_tracker
   ```

---

### Option 3: Other PostgreSQL Hosting

You can use any PostgreSQL hosting service:
- **Neon** (Serverless PostgreSQL)
- **Railway** (Easy PostgreSQL hosting)
- **AWS RDS** (Production-grade)
- **DigitalOcean** (Managed PostgreSQL)

**Connection String Format:**
```
postgresql://[USERNAME]:[PASSWORD]@[HOST]:[PORT]/[DATABASE_NAME]
```

---

## Complete .env.local Template

Create `.env.local` in your project root with:

```bash
# Database Connection (Required)
DATABASE_URL=postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres

# Google APIs (Required for search features)
GOOGLE_PLACES_API_KEY=your_google_places_api_key
GOOGLE_STREET_VIEW_API_KEY=your_google_streetview_api_key

# Google Generative AI (Required for Ask AI feature)
GEMINI_API_KEY=your_gemini_api_key

# Site URL (Required for API routes)
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Optional: Supabase (if using Supabase)
SUPABASE_URL=https://[PROJECT-REF].supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
SUPABASE_STORAGE_BUCKET=bbmp-artifacts

# Optional: Mapbox (for future map features)
NEXT_PUBLIC_MAPBOX_TOKEN=your_mapbox_token
```

---

## Verify Database Connection

After setting up `.env.local`, verify the connection:

```bash
# Test database connection
npm run dev

# The app should start without database connection errors
# Check terminal for any connection errors
```

Or test directly:

```bash
# Using psql (if installed locally)
psql $DATABASE_URL

# Should connect successfully
```

---

## Next Steps After Database Setup

1. **Run Database Migrations**
   ```bash
   npx drizzle-kit push
   ```
   This creates all necessary tables in your database.

2. **Seed Data** (Optional)
   - Load ward data
   - Load work orders data
   - See `SETUP.md` for data loading instructions

3. **Run Tests**
   ```bash
   # Unit tests (doesn't need DB)
   npm test

   # E2E tests (needs DB for full functionality)
   npm run test:e2e
   ```

---

## Troubleshooting

### "DATABASE_URL environment variable is not set"
- Make sure `.env.local` exists in project root
- Check that `DATABASE_URL` line is correct (no quotes needed)
- Restart dev server after adding `.env.local`

### "Connection timeout" errors
- Check your database is running (if local)
- Verify connection string format is correct
- Check firewall/network settings
- For Supabase: Make sure you're using Transaction Pooler URL (port 6543)

### "relation does not exist" errors
- Run `npx drizzle-kit push` to create tables
- Check database has the correct schema

### Authentication errors
- Verify username and password are correct
- Check database user has proper permissions
- For Supabase: Reset password if needed

---

## Security Notes

⚠️ **Never commit `.env.local` to Git!**
- `.env.local` is already in `.gitignore`
- Use environment variables in production (Vercel, etc.)
- Rotate database passwords regularly

---

## Production Deployment

For Vercel deployment:

1. **Add Environment Variables in Vercel Dashboard**
   - Go to Project Settings → Environment Variables
   - Add `DATABASE_URL` and other required variables
   - Use same values as `.env.local`

2. **Use Transaction Pooler for Production**
   - Supabase Transaction Pooler handles connection pooling better
   - Recommended for serverless environments like Vercel

---

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL Connection Strings](https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-CONNSTRING)
- [Drizzle ORM Docs](https://orm.drizzle.team/docs/overview)

