# Troubleshooting Guide

## Chrome Extension Issues

### "Failed to load extension" - Underscore Files Error

**Problem**: Chrome extensions cannot have files or directories starting with underscores (`_`).

**Solution**: The build script automatically handles this by:
1. Filtering out Next.js metadata files (`__next.*.txt`)
2. Renaming `_next` directory to `next`
3. Updating all HTML references from `/_next/` to `/next/`
4. Excluding `_not-found` directory

**Verify Fix**:
```bash
# Check for underscore files (should return nothing)
find extension -maxdepth 1 -name "_*" -o -name "__*"

# Verify next directory exists
ls -la extension/next/
```

### Extension Icon Not Appearing

**Problem**: Extension icon doesn't show up in Chrome toolbar.

**Possible Causes**:
1. Not on a Google Sheets page (extension is only active on `https://docs.google.com/spreadsheets/*`)
2. Extension not properly loaded

**Solution**:
1. Navigate to any Google Sheets page
2. Check `chrome://extensions/` to verify extension is enabled
3. Look for any error messages in the extension details

### Extension Opens Blank Page

**Problem**: Clicking extension opens a tab but shows blank page or errors.

**Debugging Steps**:

1. **Open Developer Tools**:
   - Right-click on the extension tab
   - Select "Inspect"
   - Check Console for errors

2. **Common Issues**:
   - **Missing assets**: Verify `next/static/` directory has CSS/JS files
   - **CSP errors**: Check browser console for Content Security Policy violations
   - **Path errors**: Verify HTML references `/next/` not `/_next/`

3. **Verify Build**:
   ```bash
   # Check index.html has correct paths
   grep "next/" extension/index.html

   # Verify static assets exist
   ls -R extension/next/static/
   ```

### Sample Data Not Loading

**Problem**: "Load Sample Data" button doesn't work or shows errors.

**Debugging**:
1. Open browser DevTools (F12)
2. Click "Load Sample Data"
3. Check Console for errors
4. Verify data is loaded by checking:
   ```javascript
   // In console
   console.log(transactions.length, categories.length)
   ```

### CSV Upload Not Working

**Problem**: CSV paste/upload doesn't trigger visualization.

**Check**:
1. CSV format is correct (has required columns)
2. Browser console for validation errors
3. Error messages displayed in red box below upload area

**Required CSV Format**:

**Transactions.csv**:
```csv
Date,Category,Amount,Description
2024-01-15,Rent,-2800,Monthly rent
2024-01-20,Primary Salary,18000,Paycheck
```

**Categories.csv**:
```csv
Category,Group,Type,Hide from Reports
Rent,Housing,Expense,false
Primary Salary,Employment Income,Income,false
```

### Sankey Diagram Not Rendering

**Problem**: Data loads but diagram doesn't appear.

**Debugging**:
1. Open DevTools Console
2. Look for D3.js errors
3. Check if SVG element exists: `document.querySelector('svg.sankey-diagram')`
4. Verify data transformation: Check browser console for `sankeyData`

**Common Causes**:
- No transactions in selected date range
- Categories don't match transaction categories
- All categories marked as "Hide from Reports"

### Date Range Filter Not Working

**Problem**: Changing date range doesn't update diagram.

**Check**:
1. Date range is valid (start < end)
2. Transactions exist within selected range
3. Browser console for re-render errors

### Performance Issues

**Problem**: Extension is slow with large datasets.

**Solutions**:
1. Limit date range to smaller windows
2. Use Chrome Task Manager to check memory usage
3. Consider reducing transaction dataset size

**Performance Tips**:
- Start with 1-3 months of data
- Use "Current Month" preset for faster rendering
- Close other Chrome tabs to free up memory

## Development Issues

### Build Failures

**TypeScript Errors**:
```bash
# Run type checking
npm run build

# Check specific file
npx tsc app/components/[Component].tsx --noEmit
```

**Next.js Build Errors**:
- Clear `.next` and `out` directories
- Delete `node_modules` and reinstall
- Check Node.js version (requires v20+)

### Hot Reload Not Working

**Development Mode**:
```bash
# For development testing (not extension)
npm run dev
# Open http://localhost:3000
```

Note: Development mode won't work as extension - must build for extension testing.

## Getting Help

1. **Check browser console** (F12) for errors
2. **Check extension background page** errors:
   - Go to `chrome://extensions/`
   - Click "Inspect views: background page" under extension
3. **Rebuild extension**:
   ```bash
   npm run build:extension
   ```
4. **Reload extension** in Chrome after rebuild

## Known Limitations (MVP)

- No data persistence (data clears when tab closes)
- No Google Sheets API integration (manual CSV export required)
- No transaction drill-down (clicking nodes doesn't show details)
- Sample data is static (doesn't update with real patterns)
- Icons are placeholder PNGs (not professional designs)

## Next Steps

If issues persist:
1. Check [README.md](README.md) for setup instructions
2. Verify all dependencies installed: `npm install`
3. Check Node.js version: `node --version` (should be v20+)
4. Try clean rebuild:
   ```bash
   rm -rf node_modules out extension .next
   npm install
   npm run build:extension
   ```
