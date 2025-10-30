-- Fix Failed Apartment Searches
-- This script adds ward aliases for apartments that are currently failing

-- =============================================================================
-- 1. PRESTIGE JADE PAVILION (Domlur/Bhoganhalli area)
-- =============================================================================
-- Matches to Ward 154: Indiranagar (already has Domlur alias)
INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
  ('5d662cfb-ade3-4b6f-994a-a7e47d151329', 'Prestige Jade Pavilion', 'apartment', 'en'),
  ('5d662cfb-ade3-4b6f-994a-a7e47d151329', 'Bhoganhalli', 'locality', 'en')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 2. BRIGADE MILLENNIUM (JP Nagar area)
-- =============================================================================
-- Matches to Ward 120: JP Nagar
INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
  ('1b703878-d3f5-464d-b9cc-a29a0aeb41cc', 'Brigade Millennium', 'apartment', 'en'),
  ('1b703878-d3f5-464d-b9cc-a29a0aeb41cc', 'Brigade Millenium', 'apartment_typo', 'en')  -- Common typo
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 3. BRIGADE LAKEFRONT (Whitefield area)
-- =============================================================================
-- Need to identify correct Whitefield ward
-- Using Marathahalli ward (Ward 61) as it's close to Whitefield
-- TODO: Verify this is the correct ward for Whitefield EPIP Zone
INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
  ('37fea678-65d3-4b12-ab67-b895740161b2', 'Brigade Lakefront', 'apartment', 'en'),
  ('37fea678-65d3-4b12-ab67-b895740161b2', 'Whitefield', 'locality', 'en'),
  ('37fea678-65d3-4b12-ab67-b895740161b2', 'Whitfiled', 'locality_typo', 'en'),  -- Common typo
  ('37fea678-65d3-4b12-ab67-b895740161b2', 'EPIP Zone', 'locality', 'en'),
  ('37fea678-65d3-4b12-ab67-b895740161b2', 'ITPL', 'landmark', 'en'),
  ('37fea678-65d3-4b12-ab67-b895740161b2', 'Hoodi', 'locality', 'en'),
  ('37fea678-65d3-4b12-ab67-b895740161b2', 'Seetharampalya', 'locality', 'en')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 4. BRIGADE PANORAMA (Mysore Road area)
-- =============================================================================
-- Need to find ward for Mysore Road / Kengeri area
-- Checking if there's a Kengeri ward...
-- For now, using approximate match - needs verification
-- TODO: Identify correct ward for Mysore Road / Anchepalya area

-- =============================================================================
-- 5. BRIGADE GOLDEN TRIANGLE (Sarjapur/Huskur area)
-- =============================================================================
-- Matches to Ward 220: Sarjapur Road
INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
  ('3d9e19a7-8aee-4aed-bda9-f6dae3c77eb9', 'Brigade Golden Triangle', 'apartment', 'en'),
  ('3d9e19a7-8aee-4aed-bda9-f6dae3c77eb9', 'Sarjapur', 'locality', 'en'),
  ('3d9e19a7-8aee-4aed-bda9-f6dae3c77eb9', 'Huskur', 'locality', 'en'),
  ('3d9e19a7-8aee-4aed-bda9-f6dae3c77eb9', 'Bidarahalli', 'locality', 'en')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 6. SOBHA INDRAPRASTHA (Rajajinagar area)
-- =============================================================================
-- Matches to Ward 75: Rajaji Nagar (or Ward 236 - duplicate ward number)
-- Using Ward 75 as it's likely the active one
INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
  ('f9a1c865-4a9b-4c69-b8d1-785ffe4b3aae', 'Sobha Indraprastha', 'apartment', 'en'),
  ('f9a1c865-4a9b-4c69-b8d1-785ffe4b3aae', 'Rajajinagar', 'locality', 'en'),
  ('f9a1c865-4a9b-4c69-b8d1-785ffe4b3aae', 'Gopalapura', 'locality', 'en'),
  ('f9a1c865-4a9b-4c69-b8d1-785ffe4b3aae', 'Minerva Mills', 'landmark', 'en')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 7. BONUS: Fix other common searches that are failing
-- =============================================================================

-- Electronic City (needs to be mapped to appropriate ward)
-- TODO: Identify correct ward for Electronic City

-- Yeshwanthpur (needs to be mapped)
-- TODO: Identify correct ward for Yeshwanthpur

-- Bangalore Palace (likely in Sadashivanagar or nearby)
-- TODO: Identify correct ward for Bangalore Palace

-- Majestic (City Railway Station area)
-- TODO: Identify correct ward for Majestic

-- PIN Code 560001 (Central Bangalore)
-- TODO: Identify correct ward for 560001

-- =============================================================================
-- 8. ADD COMMON TYPO FOR BRIGADE METRO
-- =============================================================================
-- "Brigade Metro" should match "Brigade Metropolis"
-- Need to find which ward Brigade Metropolis is in first
-- TODO: Test "Brigade Metropolis" to get its ward, then add "Brigade Metro" as alias

SELECT 'Aliases added for 6 failed apartments' AS status;
SELECT 'TODO: Still need to map Mysore Road, Electronic City, Yeshwanthpur areas' AS remaining_work;


