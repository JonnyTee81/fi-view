-- GENERATED FILE. Do not edit; run `npm run supabase:integration:reset`.

-- Source: supabase/schema.sql followed by all applicable tracked migrations.

-- VizFlow Database Schema for Supabase

-- User settings table
CREATE TABLE user_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  google_sheet_id TEXT,
  google_sheet_name TEXT,
  google_sheet_url TEXT,
  last_sync_time TIMESTAMPTZ,
  cache_retention_policy TEXT DEFAULT 'forever',
  default_date_preset TEXT DEFAULT 'current-month',
  show_savings BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Cached transactions (for faster loading across sessions)
CREATE TABLE cached_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  description TEXT,
  category TEXT,
  amount DECIMAL(12, 2) NOT NULL,
  account TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cached categories
CREATE TABLE cached_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  group_name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Income', 'Expense')),
  hide_from_reports BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, category)
);

-- Indexes for performance
CREATE INDEX idx_user_settings_user_id ON user_settings(user_id);
CREATE INDEX idx_cached_transactions_user_id ON cached_transactions(user_id);
CREATE INDEX idx_cached_transactions_date ON cached_transactions(user_id, date);
CREATE INDEX idx_cached_categories_user_id ON cached_categories(user_id);

-- Row Level Security (RLS) policies
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE cached_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cached_categories ENABLE ROW LEVEL SECURITY;

-- Users can only access their own data
CREATE POLICY "Users can view own settings" ON user_settings
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own settings" ON user_settings
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own settings" ON user_settings
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own transactions" ON cached_transactions
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own transactions" ON cached_transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own transactions" ON cached_transactions
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own categories" ON cached_categories
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own categories" ON cached_categories
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own categories" ON cached_categories
  FOR DELETE USING (auth.uid() = user_id);


-- Tracked migration: add_last_sync_time.sql
-- Add last_sync_time column to user_settings table
-- This tracks when the user last refreshed data from Google Sheets

ALTER TABLE user_settings
ADD COLUMN IF NOT EXISTS last_sync_time TIMESTAMPTZ;

-- Add comment for documentation
COMMENT ON COLUMN user_settings.last_sync_time IS 'Timestamp of the last successful data sync from Google Sheets';


-- Tracked migration: add_missing_columns.sql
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
