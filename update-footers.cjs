import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = __dirname;

const MOBILE_BOTANICAL_SVG = `    <!-- Mobile Botanical Decoration (visible only ≤768px) -->
    <svg class="footer__mobile-botanical" viewBox="0 0 390 300" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
        <!-- Main stem (left side) -->
        <path d="M 80 300 C 75 250 85 200 70 150 C 58 110 65 70 72 30" stroke-width="1.2" opacity="0.35"/>
        
        <!-- Second stem (center-left) -->
        <path d="M 150 300 C 155 260 140 220 148 175 C 155 140 145 100 155 60" stroke-width="1" opacity="0.28"/>
        
        <!-- Third stem (right side) -->
        <path d="M 310 300 C 315 260 305 210 318 165 C 328 128 320 85 325 45" stroke-width="1" opacity="0.25"/>
        
        <!-- Small leaf on left stem (around y=200) -->
        <path d="M 70 200 C 50 190 38 178 42 165 C 58 172 68 185 70 200 Z" fill="rgba(198,165,106,0.06)" stroke-width="0.9" opacity="0.4"/>
        
        <!-- Small leaf right of left stem (around y=160) -->
        <path d="M 73 160 C 95 150 110 155 112 168 C 96 168 80 162 73 160 Z" fill="rgba(198,165,106,0.06)" stroke-width="0.9" opacity="0.4"/>
        
        <!-- Leaf on second stem (around y=180) -->
        <path d="M 148 180 C 128 172 118 160 122 148 C 138 153 146 165 148 180 Z" fill="rgba(198,165,106,0.06)" stroke-width="0.9" opacity="0.35"/>
        
        <!-- Leaf on second stem right side (around y=130) -->
        <path d="M 150 130 C 170 122 182 128 182 140 C 168 140 155 135 150 130 Z" fill="rgba(198,165,106,0.06)" stroke-width="0.9" opacity="0.35"/>
        
        <!-- Tiny poppy bud left stem top -->
        <path d="M 72 30 C 65 22 60 12 65 5 C 72 0 80 8 78 18 C 76 26 72 30 72 30 Z" fill="rgba(198,165,106,0.08)" stroke-width="1" opacity="0.4"/>
        
        <!-- Tiny poppy bud second stem top -->
        <path d="M 155 60 C 150 50 148 38 154 32 C 160 26 168 32 166 42 C 163 52 155 60 155 60 Z" fill="rgba(198,165,106,0.08)" stroke-width="1" opacity="0.4"/>
        
        <!-- Small floating petal -->
        <path d="M 220 120 C 215 112 218 105 226 108 C 232 112 228 122 220 120 Z" fill="rgba(198,165,106,0.06)" stroke-width="0.8" opacity="0.3"/>
        
        <!-- Right stem small leaf -->
        <path d="M 318 165 C 338 158 350 164 350 176 C 336 176 322 170 318 165 Z" fill="rgba(198,165,106,0.06)" stroke-width="0.9" opacity="0.25"/>
        
        <!-- Right stem tiny bud top -->
        <path d="M 325 45 C 320 36 318 26 323 20 C 330 15 337 22 334 32 C 331 40 325 45 325 45 Z" fill="rgba(198,165,106,0.06)" stroke-width="1" opacity="0.3"/>
      </g>
    </svg>

    <!-- Linear Poppy Motif (گل شقایق خطی لوکس) -->
    <svg class="footer__poppy-art" viewBox="0 0 400 480" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="poppyGlow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#E8B5AC" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#C6786B" stop-opacity="0.05"/>
        </linearGradient>
      </defs>
      <g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
        <!-- Main stem with natural organic curve -->
        <path d="M 240 480 C 235 400 210 320 225 240 C 235 190 250 160 255 130" stroke-width="1.8" />
        <!-- Secondary stem with nodding bud -->
        <path d="M 218 340 C 170 300 130 250 145 180 C 152 145 135 110 115 100" stroke-width="1.5" />
        
        <!-- Nodding poppy bud -->
        <path d="M 115 100 C 105 95 95 105 95 120 C 95 135 110 145 125 135 C 135 125 130 108 115 100 Z" fill="url(#poppyGlow)" stroke-width="1.3" />
        <path d="M 102 108 C 108 118 115 126 122 130" stroke-width="0.9" opacity="0.7"/>
        <path d="M 115 95 C 112 85 108 78 105 72" stroke-width="1.2"/>

        <!-- Small leaf accents on stem -->
        <path d="M 228 360 C 255 350 280 365 295 385 C 275 385 250 378 226 366" stroke-width="1.2" fill="url(#poppyGlow)" opacity="0.8"/>
        <path d="M 221 285 C 195 280 175 292 160 308 C 178 306 202 298 223 288" stroke-width="1.2" fill="url(#poppyGlow)" opacity="0.8"/>

        <!-- Main Poppy Blossom -->
        <!-- Outer Petal Back Left -->
        <path d="M 255 130 C 220 120 170 90 175 45 C 190 15 245 25 260 55 C 265 85 260 110 255 130 Z" fill="url(#poppyGlow)" stroke-width="1.4" />
        <path d="M 195 40 C 215 65 235 90 255 125" stroke-width="0.8" opacity="0.6"/>
        <path d="M 220 30 C 235 55 248 85 257 120" stroke-width="0.8" opacity="0.6"/>

        <!-- Outer Petal Back Right -->
        <path d="M 255 130 C 285 115 340 95 355 55 C 365 25 315 10 285 30 C 265 50 258 90 255 130 Z" fill="url(#poppyGlow)" stroke-width="1.4" />
        <path d="M 330 45 C 310 70 285 95 258 126" stroke-width="0.8" opacity="0.6"/>
        <path d="M 300 25 C 285 55 272 85 256 120" stroke-width="0.8" opacity="0.6"/>

        <!-- Left Main Petal -->
        <path d="M 255 130 C 210 135 150 125 140 85 C 130 50 170 40 205 60 C 235 75 250 105 255 130 Z" fill="url(#poppyGlow)" stroke-width="1.4" />
        <path d="M 160 75 C 190 90 220 110 252 128" stroke-width="0.8" opacity="0.6"/>
        <path d="M 175 62 C 205 80 230 102 254 126" stroke-width="0.8" opacity="0.6"/>

        <!-- Right Main Petal -->
        <path d="M 255 130 C 295 135 355 130 370 95 C 382 60 340 45 305 65 C 275 80 260 105 255 130 Z" fill="url(#poppyGlow)" stroke-width="1.4" />
        <path d="M 350 82 C 320 95 290 112 258 128" stroke-width="0.8" opacity="0.6"/>
        <path d="M 330 65 C 305 82 280 105 256 126" stroke-width="0.8" opacity="0.6"/>

        <!-- Foreground Petal Front -->
        <path d="M 215 115 C 205 145 230 175 255 175 C 280 175 305 145 295 115 C 280 135 230 135 215 115 Z" fill="url(#poppyGlow)" stroke-width="1.4" />
        <path d="M 235 155 C 245 145 255 138 255 130" stroke-width="0.8" opacity="0.6"/>
        <path d="M 275 155 C 265 145 255 138 255 130" stroke-width="0.8" opacity="0.6"/>

        <!-- Center Poppy Seed Capsule (Crowned disc) -->
        <ellipse cx="255" cy="122" rx="9" ry="8" fill="url(#poppyGlow)" stroke-width="1.4" />
        <path d="M 255 114 L 255 130" stroke-width="1" />
        <path d="M 247 118 L 263 126" stroke-width="1" />
        <path d="M 247 126 L 263 118" stroke-width="1" />
        <circle cx="255" cy="122" r="3" fill="currentColor" stroke="none" opacity="0.85"/>

        <!-- Radiating Delicate Stamen lines around capsule -->
        <circle cx="242" cy="112" r="1.2" fill="currentColor" />
        <circle cx="246" cy="107" r="1.2" fill="currentColor" />
        <circle cx="255" cy="104" r="1.2" fill="currentColor" />
        <circle cx="264" cy="107" r="1.2" fill="currentColor" />
        <circle cx="268" cy="112" r="1.2" fill="currentColor" />
        <circle cx="270" cy="122" r="1.2" fill="currentColor" />
        <circle cx="268" cy="132" r="1.2" fill="currentColor" />
        <circle cx="262" cy="138" r="1.2" fill="currentColor" />
        <circle cx="248" cy="138" r="1.2" fill="currentColor" />
        <circle cx="242" cy="132" r="1.2" fill="currentColor" />
        <circle cx="240" cy="122" r="1.2" fill="currentColor" />

        <path d="M 250 116 L 244 113" stroke-width="0.8" opacity="0.7"/>
        <path d="M 252 115 L 248 109" stroke-width="0.8" opacity="0.7"/>
        <path d="M 255 114 L 255 106" stroke-width="0.8" opacity="0.7"/>
        <path d="M 258 115 L 262 109" stroke-width="0.8" opacity="0.7"/>
        <path d="M 260 116 L 266 113" stroke-width="0.8" opacity="0.7"/>
        <path d="M 262 122 L 268 122" stroke-width="0.8" opacity="0.7"/>
        <path d="M 260 128 L 266 131" stroke-width="0.8" opacity="0.7"/>
        <path d="M 258 129 L 261 136" stroke-width="0.8" opacity="0.7"/>
        <path d="M 252 129 L 249 136" stroke-width="0.8" opacity="0.7"/>
        <path d="M 250 128 L 244 131" stroke-width="0.8" opacity="0.7"/>
        <path d="M 248 122 L 242 122" stroke-width="0.8" opacity="0.7"/>
      </g>
    </svg>`;

// Find all HTML files (exclude dist folder)
const htmlFiles = [];
function findHtmlFiles(dir, base = dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.name === 'dist' || entry.name === '.git' || entry.name === '.agents') continue;
    if (entry.isDirectory()) {
      findHtmlFiles(fullPath, base);
    } else if (entry.name.endsWith('.html') && !entry.name.includes('test-') && !entry.name.includes('consultation-formsubmit') && !entry.name.includes('consultation-emailjs')) {
      htmlFiles.push(fullPath);
    }
  }
}
findHtmlFiles(rootDir);

let updatedCount = 0;
let skippedCount = 0;

for (const filePath of htmlFiles) {
  const content = fs.readFileSync(filePath, 'utf-8');
  
  // Check if file has footer
  if (!content.includes('<footer class="site-footer">')) continue;
  
  // Extract relative path from root for logging
  const relPath = path.relative(rootDir, filePath);
  
  // Check if already has mobile botanical SVG
  if (content.includes('footer__mobile-botanical')) {
    skippedCount++;
    console.log(`  SKIP (already has mobile-botanical): ${relPath}`);
    continue;
  }
  
  // Replace the ending of the footer (the closing </svg> of poppy art followed by </footer>)
  // Match the poppy SVG ending and close footer
  const footerPattern = /(    <\/svg>\n  <\/footer>)/;
  
  if (!footerPattern.test(content)) {
    console.log(`  WARN: could not find footer closing pattern: ${relPath}`);
    continue;
  }
  
  // Replace: add mobile botanical SVG before the poppy SVG closing
  const newContent = content.replace(
    /(    <\/svg>\n)(  <\/footer>)/,
    `\n${MOBILE_BOTANICAL_SVG}\n$2`
  );
  
  fs.writeFileSync(filePath, newContent, 'utf-8');
  updatedCount++;
  console.log(`  ✓ UPDATED: ${relPath}`);
}

console.log(`\nDone! Updated: ${updatedCount}, Skipped (already had): ${skippedCount}`);
