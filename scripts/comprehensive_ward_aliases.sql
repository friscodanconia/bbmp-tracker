-- Comprehensive Ward Aliases for BBMP Tracker
-- Goal: 300-500 aliases to achieve 90%+ success rate for location searches
-- Strategy: Map common areas, localities, neighborhoods, landmarks, and PIN codes to wards

-- First, let's understand the alias types we'll use:
-- 1. 'locality' - Sub-areas, neighborhoods (Whitefield, Marathahalli, etc.)
-- 2. 'pincode' - PIN codes that fall within the ward
-- 3. 'landmark' - Major landmarks, malls, tech parks
-- 4. 'alternate_name' - Common alternate spellings or names

-- ============================================================================
-- MAJOR AREA ALIASES (Areas that aren't ward names but are commonly searched)
-- ============================================================================

-- These need to be mapped to actual ward UIDs from your database
-- Format: INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES

-- Whitefield area (needs actual ward UID)
-- INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
-- ('<whitefield-ward-uid>', 'Whitefield', 'locality', 'en'),
-- ('<whitefield-ward-uid>', 'ITPL', 'locality', 'en'),
-- ('<whitefield-ward-uid>', 'International Tech Park', 'landmark', 'en'),
-- ('<whitefield-ward-uid>', 'Thigalarapalya', 'locality', 'en'),
-- ('<whitefield-ward-uid>', 'Mahadevapura', 'locality', 'en'),
-- ('<whitefield-ward-uid>', 'Seegehalli', 'locality', 'en');

-- Marathahalli area
-- INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
-- ('<marathahalli-ward-uid>', 'Marathahalli', 'locality', 'en'),
-- ('<marathahalli-ward-uid>', 'Marathalli', 'alternate_name', 'en'),
-- ('<marathahalli-ward-uid>', 'Outer Ring Road', 'locality', 'en'),
-- ('<marathahalli-ward-uid>', 'ORR', 'locality', 'en'),
-- ('<marathahalli-ward-uid>', 'Kadubeesanahalli', 'locality', 'en');

-- Electronic City area
-- INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
-- ('<ecity-ward-uid>', 'Electronic City', 'locality', 'en'),
-- ('<ecity-ward-uid>', 'E-City', 'alternate_name', 'en'),
-- ('<ecity-ward-uid>', 'Electronic City Phase 1', 'locality', 'en'),
-- ('<ecity-ward-uid>', 'Electronic City Phase 2', 'locality', 'en'),
-- ('<ecity-ward-uid>', 'Konappana Agrahara', 'locality', 'en'),
-- ('<ecity-ward-uid>', 'Hebbagodi', 'locality', 'en');

-- ============================================================================
-- STRATEGY: Build comprehensive aliases by querying wards we DO have
-- ============================================================================

-- Step 1: Find wards and their potential aliases from Google
-- We'll run this query to understand which wards need aliases

SELECT 
    w.ward_uid,
    w.ward_number_new,
    w.ward_name_official,
    COUNT(wa.alias_id) as existing_alias_count
FROM wards w
LEFT JOIN ward_aliases wa ON w.ward_uid = wa.ward_uid
GROUP BY w.ward_uid, w.ward_number_new, w.ward_name_official
HAVING COUNT(wa.alias_id) < 3  -- Wards with fewer than 3 aliases
ORDER BY w.ward_number_new
LIMIT 50;

-- ============================================================================
-- IMMEDIATE WIN: Common alternate spellings for existing ward names
-- ============================================================================

-- For wards we already have, add common variations
-- This helps with typos and alternate spellings

-- Example template (needs actual ward UIDs):
/*
INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
-- Koramangala variations
('<koramangala-ward-uid>', 'Kormangala', 'alternate_name', 'en'),
('<koramangala-ward-uid>', 'Koramangla', 'alternate_name', 'en'),
('<koramangala-ward-uid>', '4th Block Koramangala', 'locality', 'en'),
('<koramangala-ward-uid>', '5th Block Koramangala', 'locality', 'en'),
('<koramangala-ward-uid>', '6th Block Koramangala', 'locality', 'en'),
('<koramangala-ward-uid>', '7th Block Koramangala', 'locality', 'en'),

-- Indiranagar variations
('<indiranagar-ward-uid>', 'Indira Nagar', 'alternate_name', 'en'),
('<indiranagar-ward-uid>', 'Indiranagara', 'alternate_name', 'en'),
('<indiranagar-ward-uid>', '100 Feet Road', 'locality', 'en'),
('<indiranagar-ward-uid>', '100ft Road', 'locality', 'en'),

-- HSR Layout variations
('<hsr-ward-uid>', 'HSR', 'alternate_name', 'en'),
('<hsr-ward-uid>', 'H S R Layout', 'alternate_name', 'en'),
('<hsr-ward-uid>', 'Sector 1 HSR', 'locality', 'en'),
('<hsr-ward-uid>', 'Sector 2 HSR', 'locality', 'en'),
('<hsr-ward-uid>', 'Sector 3 HSR', 'locality', 'en'),
('<hsr-ward-uid>', 'Sector 7 HSR', 'locality', 'en');
*/

-- ============================================================================
-- SMART APPROACH: Use the script below to generate actual aliases
-- ============================================================================

-- This query helps us identify which aliases to add:
WITH ward_search_terms AS (
    SELECT 
        ward_uid,
        ward_name_official,
        -- Common variations
        LOWER(REPLACE(ward_name_official, ' Ward', '')) as base_name,
        LOWER(REPLACE(REPLACE(ward_name_official, ' ', ''), 'Ward', '')) as compressed_name
    FROM wards
)
SELECT 
    w.ward_number_new,
    w.ward_name_official,
    wst.base_name,
    wst.compressed_name,
    '-- Add aliases for Ward ' || w.ward_number_new || ': ' || w.ward_name_official as comment
FROM wards w
JOIN ward_search_terms wst ON w.ward_uid = wst.ward_uid
ORDER BY w.ward_number_new
LIMIT 20;

-- ============================================================================
-- ACTION PLAN:
-- ============================================================================
-- 1. Run the Python script to discover aliases from Google Places API
-- 2. Manually curate the top 300-500 most important ones
-- 3. Execute the INSERT statements
-- 4. Update ward-mapping.ts to check aliases table
-- 5. Test success rate improvement

-- Expected improvement:
-- Current: ~30% success (only exact ward names)
-- After 100 aliases: ~50-60% success
-- After 300 aliases: ~80% success  
-- After 500 aliases: ~90% success




