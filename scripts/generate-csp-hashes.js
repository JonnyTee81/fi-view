const fs = require('fs-extra');
const path = require('path');
const crypto = require('crypto');

const EXT_DIR = path.join(__dirname, '../extension');

function generateHash(content) {
  return 'sha256-' + crypto.createHash('sha256').update(content, 'utf8').digest('base64');
}

async function extractInlineScripts() {
  const indexPath = path.join(EXT_DIR, 'index.html');
  const html = await fs.readFile(indexPath, 'utf8');

  // Match inline scripts
  const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/g;
  const hashes = new Set();

  let match;
  while ((match = scriptRegex.exec(html)) !== null) {
    const scriptContent = match[1].trim();
    if (scriptContent && !match[0].includes('src=')) {
      // This is an inline script
      const hash = generateHash(scriptContent);
      hashes.add(`'${hash}'`);
    }
  }

  return Array.from(hashes);
}

async function updateManifestWithHashes() {
  console.log('Generating CSP hashes for inline scripts...');

  const hashes = await extractInlineScripts();
  console.log(`Found ${hashes.length} inline scripts`);

  const manifestPath = path.join(EXT_DIR, 'manifest.json');
  const manifest = await fs.readJSON(manifestPath);

  // Update CSP with hashes
  const cspDirective = `script-src 'self' 'wasm-unsafe-eval' ${hashes.join(' ')}; object-src 'self'`;

  manifest.content_security_policy = {
    extension_pages: cspDirective
  };

  await fs.writeJSON(manifestPath, manifest, { spaces: 2 });

  console.log('✓ Updated manifest.json with CSP hashes');
  console.log(`CSP directive: ${cspDirective}`);
}

updateManifestWithHashes().catch(console.error);
