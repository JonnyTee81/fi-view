# Vercel Deployment Guide

This guide will walk you through deploying VizFlow for Tiller to Vercel.

## Prerequisites

- [ ] GitHub account with your code pushed to a repository
- [ ] Vercel account (free tier works fine)
- [ ] Google Cloud project with OAuth credentials (from GOOGLE_SHEETS_SETUP.md)

## Step 1: Prepare Your Repository

### 1.1 Commit All Changes
```bash
git add .
git commit -m "Prepare for Vercel deployment"
git push origin main
```

### 1.2 Verify .gitignore
Make sure these files are NOT committed:
- `.env.local` (contains secrets)
- `.env*.local`
- `node_modules/`
- `.next/`
- `out/`

Your `.gitignore` should already have these, but double-check.

## Step 2: Update Google Cloud OAuth Settings

### 2.1 Get Your Vercel Domain
Once you deploy to Vercel, you'll get a domain like:
- `https://your-app-name.vercel.app`
- Or your custom domain if you set one up

### 2.2 Add Vercel Domain to Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project (the one you created for Google Sheets integration)
3. Navigate to **"APIs & Services"** → **"Credentials"**
4. Click on your OAuth 2.0 Client ID
5. Under **"Authorized JavaScript origins"**, add:
   ```
   https://your-app-name.vercel.app
   ```
6. Under **"Authorized redirect URIs"**, add:
   ```
   https://your-app-name.vercel.app
   ```
7. Click **"Save"**

**Note:** You can add the Vercel domain after deployment, but you'll need it before the Google Sheets integration will work in production.

## Step 3: Deploy to Vercel

### 3.1 Connect to Vercel

#### Option A: Using Vercel Dashboard (Recommended for first deployment)

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"Add New..."** → **"Project"**
3. Import your GitHub repository
4. Vercel will auto-detect Next.js settings

#### Option B: Using Vercel CLI

```bash
npm i -g vercel
vercel login
vercel
```

### 3.2 Configure Environment Variables in Vercel

During deployment setup (or afterwards in Settings → Environment Variables):

1. Add **NEXT_PUBLIC_GOOGLE_CLIENT_ID**:
   - **Name**: `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
   - **Value**: Your Google OAuth Client ID (from Google Cloud Console)
   - **Environment**: Production, Preview, Development (check all)

**Important:** Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser and are safe for client-side use.

### 3.3 Deploy Settings

Vercel should auto-detect these settings:
- **Framework Preset**: Next.js
- **Build Command**: `npm run build` (NOT `build:extension`)
- **Output Directory**: `.next` (default)
- **Install Command**: `npm install` (default)

**Important**: Use `npm run build` for Vercel deployment. The `build:extension` command is only for building the Chrome extension.

Click **"Deploy"** and wait for the build to complete.

## Step 4: Post-Deployment Configuration

### 4.1 Get Your Production URL

After deployment completes:
1. Vercel will show your production URL (e.g., `https://fi-view.vercel.app`)
2. Copy this URL

### 4.2 Update Google Cloud OAuth (if not done in Step 2.2)

Go back to Google Cloud Console and add your production URL to:
- Authorized JavaScript origins
- Authorized redirect URIs

### 4.3 Test the Deployment

1. Visit your production URL
2. Click "Load Sample Data" to verify the app works
3. Try the Google Sheets integration:
   - Click "Authorize Google Sheets"
   - Sign in with your Google account
   - Paste your Tiller spreadsheet URL
   - Load the data

## Step 5: Custom Domain (Optional)

### 5.1 Add Custom Domain in Vercel

1. In your Vercel project, go to **Settings** → **Domains**
2. Add your custom domain (e.g., `cashflow.yourdomain.com`)
3. Follow Vercel's DNS configuration instructions

### 5.2 Update Google Cloud OAuth

Add your custom domain to:
- Authorized JavaScript origins: `https://cashflow.yourdomain.com`
- Authorized redirect URIs: `https://cashflow.yourdomain.com`

## Troubleshooting

### Build Fails

**Error: "Module not found"**
- Solution: Make sure all dependencies are in `package.json`
- Run `npm install` locally to verify

**Error: "Build exceeded maximum duration"**
- Solution: This shouldn't happen with this app, but if it does, upgrade Vercel plan or optimize build

### Google Sheets Authorization Fails

**Error: "redirect_uri_mismatch"**
- Solution: Double-check that your Vercel URL is added to Google Cloud Console
- Make sure there are no trailing slashes or typos
- Wait a few minutes after updating Google Cloud settings

**Error: "Access blocked: This app's request is invalid"**
- Solution: Your OAuth consent screen might not be configured correctly
- Go to Google Cloud Console → OAuth consent screen
- Make sure your email is added as a test user

### Data Not Loading

**Error: "Failed to load sheets"**
- Check browser console for detailed error messages
- Verify your Google Sheet is accessible to your account
- Make sure you selected the correct sheets (Transactions and Categories)

**Error: "Missing required columns"**
- The error message will tell you which columns are missing
- Check that your sheet has columns: Date, Category, Amount for Transactions
- Check Categories sheet has: Category, Group, Type

## Performance Optimization

### Enable Vercel Analytics (Optional)

1. In Vercel Dashboard, go to your project
2. Navigate to **Analytics** tab
3. Enable Web Analytics (free tier available)

### Monitor Build Times

- Vercel shows build duration in the deployments tab
- Typical build time for this app: 30-60 seconds

## Environment Variables Reference

| Variable | Required | Exposed to Browser | Description |
|----------|----------|-------------------|-------------|
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Yes | Yes | Google OAuth Client ID for Sheets integration |

## Continuous Deployment

Vercel automatically deploys:
- **Production**: When you push to `main` branch
- **Preview**: When you create/update a pull request

To disable auto-deployment:
1. Go to Settings → Git
2. Configure deployment branches

## Rollback

If you need to rollback a deployment:
1. Go to **Deployments** tab in Vercel
2. Find the previous working deployment
3. Click **"..."** → **"Promote to Production"**

## Support

- Vercel Docs: https://vercel.com/docs
- Vercel Support: https://vercel.com/support
- Google Cloud Support: https://console.cloud.google.com/support

## Checklist

Before going live:
- [ ] All changes committed and pushed to GitHub
- [ ] Environment variables configured in Vercel
- [ ] Google Cloud OAuth configured with production URL
- [ ] Sample data loads successfully
- [ ] Google Sheets integration works
- [ ] All visualizations render correctly
- [ ] Mobile responsive design verified
- [ ] No console errors in production

## Next Steps

After successful deployment:
1. Share the URL with users
2. Monitor usage in Vercel Analytics
3. Collect feedback
4. Iterate on features (see FUTURE_ENHANCEMENTS.md)
