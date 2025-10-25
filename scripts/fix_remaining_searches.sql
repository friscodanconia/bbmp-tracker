-- Fix Remaining Failed Searches & Improve Landmark Coverage
-- This script adds ward aliases for areas and landmarks that are currently failing

-- =============================================================================
-- 1. ELECTRONIC CITY (Major tech hub)
-- =============================================================================
-- Using Bommanahalli ward (Ward 118) as it's the main ward for Electronic City Phase 1
-- and Begur ward (Ward 135) for Electronic City Phase 2
INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
  -- Phase 1 area (Bommanahalli)
  ('5f0a7d1e-a0ae-473c-9cb8-da22e63d0126', 'Electronic City', 'locality', 'en'),
  ('5f0a7d1e-a0ae-473c-9cb8-da22e63d0126', 'Electronic City Phase 1', 'locality', 'en'),
  ('5f0a7d1e-a0ae-473c-9cb8-da22e63d0126', 'E-City', 'locality_short', 'en'),
  ('5f0a7d1e-a0ae-473c-9cb8-da22e63d0126', 'Infosys Campus', 'landmark', 'en'),
  ('5f0a7d1e-a0ae-473c-9cb8-da22e63d0126', 'Bommanahalli', 'locality', 'en'),
  -- Phase 2 area (Begur)
  ('d367cb18-1e3f-4b9e-9c9b-7e548b347847', 'Electronic City Phase 2', 'locality', 'en'),
  ('d367cb18-1e3f-4b9e-9c9b-7e548b347847', 'Begur', 'locality', 'en'),
  ('d367cb18-1e3f-4b9e-9c9b-7e548b347847', 'Hosur Road', 'landmark', 'en')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 2. YESHWANTHPUR (Major railway junction area)
-- =============================================================================
-- Ward 29: Yeshwanthpur
INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
  ('da74dcb6-9d7f-40ed-b178-051600db208e', 'Yeshwanthpur', 'locality', 'en'),
  ('da74dcb6-9d7f-40ed-b178-051600db208e', 'Yeswanthpur', 'locality_variant', 'en'),
  ('da74dcb6-9d7f-40ed-b178-051600db208e', 'Yeshwantpur', 'locality_typo', 'en'),
  ('da74dcb6-9d7f-40ed-b178-051600db208e', 'Yeshwanthpur Railway Station', 'landmark', 'en'),
  ('da74dcb6-9d7f-40ed-b178-051600db208e', 'Tumkur Road', 'landmark', 'en')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 3. BANGALORE PALACE (Tourist landmark)
-- =============================================================================
-- Ward 69: Vasanth Nagar
INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
  ('301185b5-2cc4-40dd-9882-2d54d3952e01', 'Bangalore Palace', 'landmark', 'en'),
  ('301185b5-2cc4-40dd-9882-2d54d3952e01', 'Bengaluru Palace', 'landmark', 'en'),
  ('301185b5-2cc4-40dd-9882-2d54d3952e01', 'Palace Grounds', 'landmark', 'en'),
  ('301185b5-2cc4-40dd-9882-2d54d3952e01', 'Jayamahal', 'locality', 'en'),
  ('301185b5-2cc4-40dd-9882-2d54d3952e01', 'Jayamahal Palace', 'landmark', 'en')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 4. MAJESTIC (City Railway Station & Bus Terminal)
-- =============================================================================
-- Ward 1: Kempegowda Ward
INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
  ('966defb4-f16a-4b92-a3fd-701aea91048b', 'Majestic', 'landmark', 'en'),
  ('966defb4-f16a-4b92-a3fd-701aea91048b', 'Kempegowda Bus Station', 'landmark', 'en'),
  ('966defb4-f16a-4b92-a3fd-701aea91048b', 'Bangalore City Railway Station', 'landmark', 'en'),
  ('966defb4-f16a-4b92-a3fd-701aea91048b', 'Majestic Bus Stand', 'landmark', 'en'),
  ('966defb4-f16a-4b92-a3fd-701aea91048b', 'City Market', 'landmark', 'en'),
  ('966defb4-f16a-4b92-a3fd-701aea91048b', 'Gubbi Thotadappa Road', 'locality', 'en')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 5. MG ROAD (Commercial hub - improve coverage)
-- =============================================================================
-- Ward 68: Shivaji Nagar
INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
  ('90580ec5-a2b9-488a-b7e7-44e92f26e13c', 'MG Road', 'landmark', 'en'),
  ('90580ec5-a2b9-488a-b7e7-44e92f26e13c', 'Mahatma Gandhi Road', 'landmark', 'en'),
  ('90580ec5-a2b9-488a-b7e7-44e92f26e13c', 'Trinity Circle', 'landmark', 'en'),
  ('90580ec5-a2b9-488a-b7e7-44e92f26e13c', 'Shivaji Nagar', 'locality', 'en')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 6. ORION MALL (Shopping destination - improve coverage)
-- =============================================================================
-- Ward 75: Rajaji Nagar (already has Rajajinagar alias from earlier fix)
INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
  ('f9a1c865-4a9b-4c69-b8d1-785ffe4b3aae', 'Orion Mall', 'landmark', 'en'),
  ('f9a1c865-4a9b-4c69-b8d1-785ffe4b3aae', 'Orion East Mall', 'landmark', 'en'),
  ('f9a1c865-4a9b-4c69-b8d1-785ffe4b3aae', 'Dr Rajkumar Road', 'landmark', 'en')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 7. PIN CODE 560001 (Central Bangalore)
-- =============================================================================
-- This is the central business district, mapping to Kempegowda Ward
INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
  ('966defb4-f16a-4b92-a3fd-701aea91048b', '560001', 'pincode', 'en')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 8. BONUS: Add more common landmark aliases for better coverage
-- =============================================================================

-- Cubbon Park area
INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
  ('90580ec5-a2b9-488a-b7e7-44e92f26e13c', 'Cubbon Park', 'landmark', 'en'),
  ('90580ec5-a2b9-488a-b7e7-44e92f26e13c', 'High Court', 'landmark', 'en'),
  ('90580ec5-a2b9-488a-b7e7-44e92f26e13c', 'Vidhana Soudha', 'landmark', 'en'),
  ('90580ec5-a2b9-488a-b7e7-44e92f26e13c', 'Vidhan Sabha', 'landmark', 'en')
ON CONFLICT DO NOTHING;

-- Brigade Road area
INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
  ('90580ec5-a2b9-488a-b7e7-44e92f26e13c', 'Brigade Road', 'landmark', 'en'),
  ('90580ec5-a2b9-488a-b7e7-44e92f26e13c', 'Commercial Street', 'landmark', 'en'),
  ('90580ec5-a2b9-488a-b7e7-44e92f26e13c', 'Residency Road', 'landmark', 'en')
ON CONFLICT DO NOTHING;

-- Lalbagh area (assuming it's in a southern ward - need to verify)
-- Commenting out for now as we need to identify the correct ward first
-- INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
--   ('TBD', 'Lalbagh', 'landmark', 'en'),
--   ('TBD', 'Lalbagh Botanical Garden', 'landmark', 'en')
-- ON CONFLICT DO NOTHING;

SELECT 'Fixed Electronic City, Yeshwanthpur, Bangalore Palace, Majestic, 560001' AS status;
SELECT 'Improved landmark coverage for MG Road, Orion Mall, Brigade Road, Cubbon Park' AS improvements;


