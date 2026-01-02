-- Add last_sync_time column to user_settings table
-- This tracks when the user last refreshed data from Google Sheets

ALTER TABLE user_settings
ADD COLUMN IF NOT EXISTS last_sync_time TIMESTAMPTZ;

-- Add comment for documentation
COMMENT ON COLUMN user_settings.last_sync_time IS 'Timestamp of the last successful data sync from Google Sheets';
