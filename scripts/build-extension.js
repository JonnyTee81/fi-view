const fs = require('fs-extra');
const path = require('path');

const OUT_DIR = path.join(__dirname, '../out');
const EXT_DIR = path.join(__dirname, '../extension');
const PUBLIC_DIR = path.join(__dirname, '../public');

async function buildExtension() {
  console.log('Building Chrome extension...');

  try {
    // Clean extension directory
    await fs.remove(EXT_DIR);
    await fs.ensureDir(EXT_DIR);

    // Copy Next.js build output
    console.log('Copying Next.js build output...');
    await fs.copy(OUT_DIR, EXT_DIR, {
      filter: (src) => {
        const basename = path.basename(src);
        // Exclude metadata files starting with __next.
        if (basename.startsWith('__next.')) {
          console.log(`  Skipping: ${basename}`);
          return false;
        }
        // Exclude _not-found directory (not needed for extension)
        if (basename === '_not-found') {
          console.log(`  Skipping: ${basename}`);
          return false;
        }
        return true;
      }
    });

    // Rename _next to next (Chrome doesn't allow underscore-prefixed directories)
    console.log('Renaming _next directory to next...');
    const nextSrcDir = path.join(EXT_DIR, '_next');
    const nextDestDir = path.join(EXT_DIR, 'next');
    if (await fs.pathExists(nextSrcDir)) {
      await fs.move(nextSrcDir, nextDestDir);
    }

    // Update all HTML files to use 'next' instead of '_next'
    console.log('Updating asset references...');
    const htmlFiles = await fs.readdir(EXT_DIR);
    for (const file of htmlFiles) {
      if (file.endsWith('.html')) {
        const filePath = path.join(EXT_DIR, file);
        let content = await fs.readFile(filePath, 'utf8');
        content = content.replace(/\/_next\//g, '/next/');
        await fs.writeFile(filePath, content);
      }
    }

    // Copy manifest.json
    console.log('Copying manifest.json...');
    await fs.copy(
      path.join(PUBLIC_DIR, 'manifest.json'),
      path.join(EXT_DIR, 'manifest.json')
    );

    // Copy background.js
    console.log('Copying background.js...');
    await fs.copy(
      path.join(PUBLIC_DIR, 'background.js'),
      path.join(EXT_DIR, 'background.js')
    );

    // Copy icons
    console.log('Copying icons...');
    await fs.copy(
      path.join(PUBLIC_DIR, 'icons'),
      path.join(EXT_DIR, 'icons')
    );

    // Fix HTML and manifest for CSP compliance
    console.log('Fixing extension for CSP compliance...');
    const { execSync } = require('child_process');
    execSync('node scripts/fix-extension-for-csp.js', { stdio: 'inherit' });

    // Verify index.html exists
    const indexPath = path.join(EXT_DIR, 'index.html');
    if (await fs.pathExists(indexPath)) {
      console.log('\n✓ Extension built successfully!');
      console.log(`✓ Extension directory: ${EXT_DIR}`);
      console.log('\nTo load the extension in Chrome:');
      console.log('1. Open Chrome and navigate to chrome://extensions/');
      console.log('2. Enable "Developer mode" (toggle in top right)');
      console.log('3. Click "Load unpacked"');
      console.log(`4. Select the directory: ${EXT_DIR}`);
      console.log('5. Navigate to any Google Sheets page');
      console.log('6. Click the extension icon to open the dashboard');
    } else {
      console.error('✗ Build failed: index.html not found');
      console.error('Make sure to run "npm run build" first');
      process.exit(1);
    }
  } catch (error) {
    console.error('✗ Build failed:', error.message);
    process.exit(1);
  }
}

buildExtension();
