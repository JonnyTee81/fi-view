const fs = require('fs-extra');
const path = require('path');

const EXT_DIR = path.join(__dirname, '../extension');

async function addReactInit() {
  console.log('Adding React initialization script...');

  const indexPath = path.join(EXT_DIR, 'index.html');
  let html = await fs.readFile(indexPath, 'utf8');

  // Create an init script that will be added as an external file
  const initScript = `
// React initialization for Chrome extension
(function() {
  console.log('Initializing React app...');

  // Wait for all scripts to load
  if (typeof window !== 'undefined') {
    // Give React a moment to load
    setTimeout(function() {
      console.log('React should be loaded now');

      // Try to trigger hydration if __next_f exists
      if (window.__next_f) {
        console.log('Next.js found, attempting hydration');
      } else {
        console.warn('Next.js bootstrap not found - buttons may not work');
        console.log('Available globals:', Object.keys(window).filter(k => k.includes('next') || k.includes('react')));
      }
    }, 100);
  }
})();
`;

  // Write the init script to a file
  const initScriptPath = path.join(EXT_DIR, 'init.js');
  await fs.writeFile(initScriptPath, initScript.trim());

  // Add the init script to the HTML (before closing body tag)
  html = html.replace(
    '</body>',
    '  <script src="./init.js"></script>\n</body>'
  );

  await fs.writeFile(indexPath, html);

  console.log('✓ Added React initialization script');
}

addReactInit().catch(console.error);
