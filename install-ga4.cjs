const fs = require('fs');
const path = require('path');

// GA4 tag to insert
const GA4_TAG = `  <!-- Google Analytics 4 -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-PQC8L6VP70"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-PQC8L6VP70');
  </script>`;

// All production pages to update
const pages = [
  'index.html',
  'service.html',
  'about.html',
  'consultation.html',
  'en/index.html',
  'en/service.html',
  'en/about.html',
  'en/consultation.html',
  'nl/index.html',
  'nl/service.html',
  'nl/about.html',
  'nl/consultation.html',
  'fa/index.html',
  'fa/service.html',
  'fa/about.html',
  'fa/consultation.html',
];

let updated = 0;
let skipped = 0;

for (const page of pages) {
  const filePath = path.join(__dirname, page);
  if (!fs.existsSync(filePath)) {
    console.log(`MISSING: ${page}`);
    skipped++;
    continue;
  }

  let content = fs.readFileSync(filePath, 'utf8');

  // Check if GA4 already present
  if (content.includes('G-PQC8L6VP70')) {
    console.log(`SKIP (already has GA4): ${page}`);
    skipped++;
    continue;
  }

  // Insert after <head> tag
  // Match <head> with or without attributes, with or without closing >
  const headPattern = /(<head[^>]*>)/i;
  if (!headPattern.test(content)) {
    console.log(`SKIP (no <head> found): ${page}`);
    skipped++;
    continue;
  }

  content = content.replace(headPattern, `$1\n${GA4_TAG}`);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`UPDATED: ${page}`);
  updated++;
}

console.log(`\nDone! Updated: ${updated}, Skipped: ${skipped}`);