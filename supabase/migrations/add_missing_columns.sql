-- Add missing columns to user_settings table
-- These columns are used by the Account page and Google Sheets integration

-- Add google_sheet_url column (stores the full Google Sheets URL)
ALTER TABLE user_settings
ADD COLUMN IF NOT EXISTS google_sheet_url TEXT;

-- Add cache_retention_policy column (stores user's cache retention preference)
ALTER TABLE user_settings
ADD COLUMN IF NOT EXISTS cache_retention_policy TEXT DEFAULT 'forever';

-- Add comment for documentation
COMMENT ON COLUMN user_settings.google_sheet_url IS 'Full URL of the connected Google Sheets spreadsheet';
COMMENT ON COLUMN user_settings.cache_retention_policy IS 'Cache retention policy: forever, 90days, 30days, or manual';
