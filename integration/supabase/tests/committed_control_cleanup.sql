DELETE FROM cached_transactions WHERE id = '00000000-0000-0000-0000-000000000096';
DELETE FROM cached_categories WHERE user_id = '00000000-0000-0000-0000-000000000001' AND category = 'Committed category';
DELETE FROM user_settings WHERE user_id = '00000000-0000-0000-0000-000000000001' AND google_sheet_name = 'Committed sheet';
DELETE FROM auth.users WHERE id = '00000000-0000-0000-0000-000000000001';
