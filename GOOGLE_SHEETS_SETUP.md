# Google Sheets API Setup Guide

This guide will help you set up Google Sheets API integration for VizFlow for Tiller.

## Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Enter a project name (e.g., "VizFlow for Tiller")
4. Click "Create"

## Step 2: Enable Google Sheets API

1. In your project, go to "APIs & Services" → "Library"
2. Search for "Google Sheets API"
3. Click on it and press "Enable"

## Step 3: Configure OAuth Consent Screen

1. Go to "APIs & Services" → "OAuth consent screen"
2. Select "External" user type (unless you have a Google Workspace account)
3. Click "Create"
4. Fill in the required fields:
   - **App name**: VizFlow for Tiller
   - **User support email**: Your email
   - **Developer contact email**: Your email
5. Click "Save and Continue"
6. On the "Scopes" page, click "Add or Remove Scopes"
7. Add the scope: `https://www.googleapis.com/auth/spreadsheets.readonly`
8. Click "Update" then "Save and Continue"
9. On "Test users", add your Gmail address
10. Click "Save and Continue"

## Step 4: Create OAuth 2.0 Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "+ Create Credentials" → "OAuth client ID"
3. Select "Web application"
4. Enter a name (e.g., "VizFlow Web Client")
5. Under "Authorized JavaScript origins", add:
   - `http://localhost:3000` (for development)
   - Your production domain (when deployed)
6. Under "Authorized redirect URIs", add:
   - `http://localhost:3000` (for development)
   - Your production domain (when deployed)
7. Click "Create"
8. **Copy the Client ID** - you'll need this next

## Step 5: Add Client ID to Your Project

1. Create a `.env.local` file in your project root (if it doesn't exist)
2. Add this line with your Client ID:
   ```
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
   ```
3. Save the file
4. Restart your development server

## Step 6: Test the Integration

1. Start your development server: `npm run dev`
2. Open the app in your browser
3. Click "Authorize Google Sheets"
4. Sign in with your Google account
5. Grant the requested permissions
6. Paste your Tiller Google Sheets URL
7. Click "Load Sheets" to see available sheets
8. Select "Transactions" and "Categories" sheets
9. Click "Load Data from Sheets"

## Troubleshooting

### "Google Client ID not configured" error
- Make sure you created the `.env.local` file in the project root
- Verify the environment variable name is `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- Restart your development server after adding the variable

### "Authorization error: popup_closed_by_user"
- The authorization popup was closed before completing
- Try again and complete the authorization flow

### "Failed to load sheets: The caller does not have permission"
- Make sure the Google Sheets document is accessible to your Google account
- Check that your Gmail address is added as a "Test user" in the OAuth consent screen
- Verify that you've granted the necessary permissions during authorization

### "Invalid Google Sheets URL"
- Make sure you're using the full URL from your browser
- Format should be: `https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit`

## Security Notes

- The `.env.local` file is already in `.gitignore` - never commit it to version control
- The Client ID is safe to expose in client-side code (it's public)
- OAuth tokens are stored in the browser and never sent to your server
- The app only requests read-only access to your spreadsheets

## Production Deployment

When deploying to production:

1. Add your production domain to "Authorized JavaScript origins" in Google Cloud Console
2. Add the `NEXT_PUBLIC_GOOGLE_CLIENT_ID` environment variable to your hosting platform
3. Update the OAuth consent screen to "Published" status if you want to allow any Google user

## Expected Tiller Sheet Format

### Transactions Sheet
Required columns:
- **Date**: Transaction date (MM/DD/YYYY format)
- **Category**: Category name
- **Amount**: Transaction amount (negative for expenses)

Optional columns:
- **Description**: Transaction description
- **Account**: Account name

### Categories Sheet
Required columns:
- **Category**: Category name (must match transactions)
- **Group**: Group name for aggregation
- **Type**: Either "Income" or "Expense"

Optional columns:
- **Hide from Reports**: "true" or "false" to exclude from visualization
