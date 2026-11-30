const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');

const IMG_DIR = 'img';
const QUALITY = 82;
const HERO_MAX_WIDTH = 1920;
const HERO_MOBILE_MAX_WIDTH = 937;
const PROJECT_MAX_WIDTH = 1600;
const GALLERY_MAX_WIDTH = 800;

// Priority 1: Hero images (LCP critical)
const heroImages = [
  { src: 'hero.webp', dest: 'hero.webp', maxWidth: HERO_MAX_WIDTH },
  { src: 'hero-mobile.webp', dest: 'hero-mobile.webp', maxWidth: HERO_MOBILE_MAX_WIDTH },
];

// Priority 2: Business card (about page)
const businessCard = [
  { src: 'business-card-front.webp', dest: 'business-card-front.webp', maxWidth: 1200 },
  { src: 'business-card-back.webp', dest: 'business-card-back.webp', maxWidth: 1200 },
];

// Priority 3: Project before/after images
const projectImages = [
  'عکس قبل پروژه/project-1/before.webp', 'عکس بعد پروژه/project-1/after.webp',
  'عکس قبل پروژه/project-2/before.webp', 'عکس بعد پروژه/project-2/after.webp',
  'عکس قبل پروژه/project-3/before.webp', 'عکس بعد پروژه/project-3/after.webp',
  'عکس قبل پروژه/project-4/before.webp', 'عکس بعد پروژه/project-4/after.webp',
];

// Priority 4: Gallery images
const galleryImages = [
  'living-1.webp', 'living-2.webp', 'living-3.webp', 'living-4.webp', 'living-5.webp',
  'kitchen-1.webp', 'kitchen-2.webp', 'kitchen-3.webp', 'kitchen-4.webp', 'kitchen-5.webp',
  'bedroom-1.webp', 'bedroom-2.webp', 'bedroom-3.webp', 'bedroom-4.webp', 'bedroom-5.webp',
  'bath-1.webp', 'bath-2.webp', 'bath-3.webp', 'bath-4.webp', 'bath-5.webp',
  'service-01.webp', 'service-02.webp', 'service-03.webp', 'service-04.webp',
  'service-05.webp', 'service-06.webp', 'service-07.webp',
  'workspace-1.webp', 'workspace-2.webp', 'workspace-3.webp', 'workspace-4.webp', 'workspace-5.webp',
];

// Priority 5: Other images
const otherImages = [
  'proj1.webp', 'proj2.webp', 'proj3.webp', 'proj4.webp', 'proj5.webp', 'proj6.webp',
  'prod1.webp', 'prod2.webp', 'prod3.webp', 'prod4.webp',
  'studio.webp', 'serene-curved-mediterranean-living-room.webp',
  'klaproos-logo.webp',
];

function replaceFileWindows(src, dest) {
  // Use PowerShell to handle file locking on Windows
  const psScript = `
    Copy-Item '${src}' '${dest}' -Force
    Remove-Item '${src}' -Force
  `;
  try {
    execSync(`powershell -Command "${psScript}"`, { stdpipe: 'ignore' });
  } catch (e) {
    // Fallback: try direct fs operations
    try {
      fs.copyFileSync(src, dest);
      fs.unlinkSync(src);
    } catch (e2) {
      // Last resort: try rename
      fs.unlinkSync(dest);
      fs.renameSync(src, dest);
    }
  }
}

async function optimizeImage(filePath, maxWidth) {
  const fullPath = path.join(IMG_DIR, filePath);
  if (!fs.existsSync(fullPath)) {
    console.log(`SKIP (not found): ${filePath}`);
    return null;
  }

  const originalSize = fs.statSync(fullPath).size;
  const metadata = await sharp(fullPath).metadata();
  const origWidth = metadata.width;

  // Skip if already small enough
  if (originalSize < 50000 && origWidth <= maxWidth) {
    console.log(`SKIP (already optimized): ${filePath} (${originalSize} bytes)`);
    return null;
  }

  // Write optimized to temp directory first (avoid file locking issues)
  const tempPath = path.join(os.tmpdir(), `klaproos-${Date.now()}-${Math.random().toString(36).slice(2)}.webp`);

  await sharp(fullPath)
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality: QUALITY, effort: 6 })
    .toFile(tempPath);

  const optimizedSize = fs.statSync(tempPath).size;
  const reduction = ((originalSize - optimizedSize) / originalSize * 100).toFixed(1);

  // Replace original with optimized
  replaceFileWindows(tempPath, fullPath);

  console.log(`OPTIMIZED: ${filePath} | ${origWidth}px → ${maxWidth}px | ${originalSize} → ${optimizedSize} bytes | ${reduction}% reduction`);

  return { original: originalSize, optimized: optimizedSize, reduction };
}

async function main() {
  console.log('=== Klaproos Interieur Image Optimization ===\n');

  let totalOriginal = 0;
  let totalOptimized = 0;
  let count = 0;

  // Process hero images first
  console.log('--- Priority 1: Hero Images (LCP Critical) ---');
  for (const img of heroImages) {
    const result = await optimizeImage(img.src, img.maxWidth);
    if (result) {
      totalOriginal += result.original;
      totalOptimized += result.optimized;
      count++;
    }
  }

  // Process business card
  console.log('\n--- Priority 2: Business Card ---');
  for (const img of businessCard) {
    const result = await optimizeImage(img.src, img.maxWidth);
    if (result) {
      totalOriginal += result.original;
      totalOptimized += result.optimized;
      count++;
    }
  }

  // Process project images
  console.log('\n--- Priority 3: Project Before/After ---');
  for (const img of projectImages) {
    const result = await optimizeImage(img, PROJECT_MAX_WIDTH);
    if (result) {
      totalOriginal += result.original;
      totalOptimized += result.optimized;
      count++;
    }
  }

  // Process gallery images
  console.log('\n--- Priority 4: Gallery Images ---');
  for (const img of galleryImages) {
    const result = await optimizeImage(img, GALLERY_MAX_WIDTH);
    if (result) {
      totalOriginal += result.original;
      totalOptimized += result.optimized;
      count++;
    }
  }

  // Process other images
  console.log('\n--- Priority 5: Other Images ---');
  for (const img of otherImages) {
    const result = await optimizeImage(img, 1200);
    if (result) {
      totalOriginal += result.original;
      totalOptimized += result.optimized;
      count++;
    }
  }

  console.log('\n=== Optimization Summary ===');
  console.log(`Images optimized: ${count}`);
  console.log(`Total original: ${(totalOriginal / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Total optimized: ${(totalOptimized / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Total saved: ${((totalOriginal - totalOptimized) / 1024 / 1024).toFixed(2)} MB (${((totalOriginal - totalOptimized) / totalOriginal * 100).toFixed(1)}%)`);
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});