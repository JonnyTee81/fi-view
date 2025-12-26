const fs = require('fs-extra');
const path = require('path');

const EXT_DIR = path.join(__dirname, '../extension');

async function createCSPCompliantHTML() {
  console.log('Creating CSP-compliant HTML...');

  const indexPath = path.join(EXT_DIR, 'index.html');
  const originalHtml = await fs.readFile(indexPath, 'utf8');

  // Extract the body content and styles
  const bodyMatch = originalHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/);
  const styleMatch = originalHtml.match(/<link[^>]*href="([^"]*\.css)"[^>]*>/g);
  const titleMatch = originalHtml.match(/<title>([^<]*)<\/title>/);
  const bodyClassMatch = originalHtml.match(/<body[^>]*class="([^"]*)"/);

  if (!bodyMatch) {
    console.error('Could not extract body content');
    return;
  }

  let bodyContent = bodyMatch[1];

  // Remove all inline scripts but keep the HTML structure
  bodyContent = bodyContent.replace(/<script(?![^>]*src=)[^>]*>[\s\S]*?<\/script>/g, '');

  // Get all external script files
  const scriptMatches = [...originalHtml.matchAll(/<script[^>]*src="([^"]*)"[^>]*>/g)];
  const scriptUrls = scriptMatches.map(match => match[1]).filter(url => !url.includes('noModule'));

  // Get CSS links
  const cssUrls = styleMatch ? styleMatch.map(link => {
    const match = link.match(/href="([^"]*)"/);
    return match ? match[1] : null;
  }).filter(Boolean) : [];

  const bodyClass = bodyClassMatch ? bodyClassMatch[1] : 'geist_a71539c9-module__T19VSG__variable geist_mono_8d43a2aa-module__8Li5zG__variable antialiased';

  // Create new HTML keeping the static content but without inline scripts
  const newHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>${titleMatch ? titleMatch[1] : 'Tiller Budget Visualizer'}</title>
  ${cssUrls.map(url => `<link rel="stylesheet" href="${url}"/>`).join('\n  ')}
  <link rel="icon" href="/favicon.ico" type="image/x-icon"/>
</head>
<body class="${bodyClass}">
${bodyContent}
  ${scriptUrls.map(url => `<script src="${url}" defer></script>`).join('\n  ')}
</body>
</html>`;

  // Write the new HTML
  await fs.writeFile(indexPath, newHtml);

  console.log('✓ Created CSP-compliant HTML (removed inline scripts)');
  console.log(`  - Removed all inline scripts`);
  console.log(`  - Kept ${scriptUrls.length} external scripts`);
  console.log(`  - Kept ${cssUrls.length} stylesheets`);
  console.log(`  - Preserved static HTML content for hydration`);
}

async function updateManifestCSP() {
  console.log('Updating manifest CSP...');

  const manifestPath = path.join(EXT_DIR, 'manifest.json');
  const manifest = await fs.readJSON(manifestPath);

  // Use a simple CSP without hashes
  manifest.content_security_policy = {
    extension_pages: "script-src 'self'; object-src 'self'"
  };

  await fs.writeJSON(manifestPath, manifest, { spaces: 2 });

  console.log('✓ Updated manifest with strict CSP (no inline scripts allowed)');
}

async function fixExtensionForCSP() {
  try {
    await createCSPCompliantHTML();
    await updateManifestCSP();
    console.log('\n✓ Extension is now CSP-compliant!');
  } catch (error) {
    console.error('✗ Failed to fix extension:', error.message);
    process.exit(1);
  }
}

fixExtensionForCSP();
