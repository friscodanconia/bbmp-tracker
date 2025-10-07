# Security Incident - API Keys Exposed

**Date**: January 7, 2025  
**Severity**: CRITICAL  
**Status**: REMEDIATION IN PROGRESS

## Incident Summary

API keys and credentials were accidentally committed to public GitHub repository in file `.env 2.template`.

## Exposed Credentials

### 1. Database (Supabase PostgreSQL)
- **Service**: Supabase
- **URL**: `postgresql://postgres.rxlsobbjaicryxxlcytc:PhoebeZeus0404%40@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres`
- **Action**: Reset database password immediately
- **Dashboard**: https://supabase.com/dashboard/project/rxlsobbjaicryxxlcytc/settings/database

### 2. Redis (Upstash)
- **Service**: Upstash Redis
- **URL**: Contains password
- **Action**: Reset Redis password
- **Dashboard**: https://console.upstash.com/

### 3. Supabase Keys
- **Service Role Key**: Exposed (full admin access)
- **Anon Key**: Exposed (public read access)
- **Action**: Reset both keys in Supabase dashboard
- **Dashboard**: https://supabase.com/dashboard/project/rxlsobbjaicryxxlcytc/settings/api

### 4. Mapbox Token
- **Token**: `pk.eyJ1IjoiZnJpc2NvZGFuY29uaWEiLCJhIjoiY21nZW5mYzVnMXNxODJsczdic2MyMWxuaSJ9.YVYqVEDYqLwgwT9LMCgWxg`
- **Action**: Delete and create new token
- **Dashboard**: https://account.mapbox.com/access-tokens/

### 5. Google Cloud API Keys
- **Geocoding**: `AIzaSyA_ME_MIcoFKR66yfD464scrzFkLTZKpyQ`
- **Street View**: `AIzaSyBA46evMTpovITeTADpZWZrceG-ZW8seRE`
- **Places API**: `AIzaSyBxDZCOw7_v41uw-S04Q9z166aMGxVLDzs`
- **Action**: Delete all three keys and create new restricted keys
- **Dashboard**: https://console.cloud.google.com/apis/credentials

## Immediate Actions (DO NOW)

### Step 1: Rotate All API Keys (URGENT - Do First!)

1. **Google Cloud Console**:
   - Go to: https://console.cloud.google.com/apis/credentials
   - Delete these keys:
     - `AIzaSyA_ME_MIcoFKR66yfD464scrzFkLTZKpyQ`
     - `AIzaSyBA46evMTpovITeTADpZWZrceG-ZW8seRE`
     - `AIzaSyBxDZCOw7_v41uw-S04Q9z166aMGxVLDzs`
   - Create new keys with HTTP referrer restrictions (localhost + your domain only)
   - Update `.env.local` with new keys

2. **Supabase**:
   - Go to: https://supabase.com/dashboard/project/rxlsobbjaicryxxlcytc/settings/database
   - Reset database password
   - Go to: https://supabase.com/dashboard/project/rxlsobbjaicryxxlcytc/settings/api
   - Reset service role key (click "Reset" button)
   - Update `.env.local` with new values

3. **Upstash Redis**:
   - Go to: https://console.upstash.com/
   - Reset database password or create new database
   - Update `.env.local` with new URL

4. **Mapbox**:
   - Go to: https://account.mapbox.com/access-tokens/
   - Delete token: `pk.eyJ1IjoiZnJpc2NvZGFuY29uaWEiLCJhIjoiY21nZW5mYzVnMXNxODJsczdic2MyMWxuaSJ9.YVYqVEDYqLwgwT9LMCgWxg`
   - Create new token with URL restrictions
   - Update `.env.local` with new token

### Step 2: Remove from Git History (CRITICAL)

The keys are in git history and must be completely removed:

```bash
# This will be done by the assistant
```

### Step 3: Update .gitignore

Ensure these patterns are in `.gitignore`:
- `.env*`
- `!.env.example`
- `.env.local`
- `.env.*.local`

### Step 4: Verify No Keys in Repository

After cleanup, scan repository to ensure no keys remain.

## Prevention Measures

1. **Never commit actual credentials**
   - Use `.env.example` with placeholder values only
   - Example: `DATABASE_URL=postgresql://user:password@host:5432/db`

2. **Git Pre-commit Hooks**
   - Install `git-secrets` or similar tool
   - Scan commits for patterns like API keys

3. **GitHub Secret Scanning**
   - Already enabled (caught this issue)
   - Monitor alerts: https://github.com/friscodanconia/bbmp-tracker/security

4. **Environment Variable Best Practices**
   - Use a password manager (1Password, Bitwarden) to share secrets
   - Never paste actual values in template files
   - Use GitHub Secrets for CI/CD

## Cost Impact

Monitor for unexpected charges:
- **Google Cloud**: Check billing for unauthorized usage
- **Supabase**: Monitor database connections
- **Mapbox**: Check API usage
- **Upstash**: Monitor Redis operations

## Timeline

- **15:00 IST**: Keys committed to repository
- **17:30 IST**: Google Cloud sent security alert
- **17:45 IST**: Investigation started
- **17:50 IST**: Keys identified and documented
- **Next**: Rotate all keys, remove from git history

## Status

- [ ] Google API keys rotated
- [ ] Supabase credentials rotated
- [ ] Upstash Redis rotated
- [ ] Mapbox token rotated
- [ ] Git history cleaned
- [ ] Repository re-pushed
- [ ] Verified no keys in public repo
- [ ] Updated `.env.local` with new keys
- [ ] Tested application with new keys

## Lessons Learned

1. Template files should NEVER contain real values
2. Always review files before committing
3. Use git hooks to prevent credential commits
4. Keep `.env.local` in `.gitignore` (it is, but we committed wrong file)

---

**Next Steps**: Follow the rotation steps above immediately.

