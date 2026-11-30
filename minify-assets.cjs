const { minify } = require('terser');
const CleanCSS = require('clean-css');
const fs = require('fs');
const path = require('path');

// JavaScript files to minify
const jsFiles = [
  'js/main.js',
  'js/transitions.js',
  'js/consultation-widget.js',
  'js/consultation-form.js',
  'js/contact-form-integration.js'
];

// CSS files to minify
const cssFiles = [
  'css/style.css',
  'css/consultation.css'
];

async function minifyJS(inputPath, outputPath) {
  try {
    const code = fs.readFileSync(inputPath, 'utf8');
    const result = await minify(code, {
      compress: {
        dead_code: true,
        drop_console: false,
        drop_debugger: true,
        keep_classnames: false,
        keep_fargs: true,
        keep_fnames: false,
        keep_infinity: false
      },
      mangle: {
        toplevel: false,
        keep_classnames: false,
        keep_fnames: false
      },
      format: {
        comments: false
      }
    });
    
    const originalSize = fs.statSync(inputPath).size;
    fs.writeFileSync(outputPath, result.code);
    const minifiedSize = fs.statSync(outputPath).size;
    const savings = ((originalSize - minifiedSize) / originalSize * 100).toFixed(1);
    
    console.log(`✓ ${path.basename(inputPath)}`);
    console.log(`  ${(originalSize/1024).toFixed(1)}KB → ${(minifiedSize/1024).toFixed(1)}KB (${savings}% smaller)\n`);
  } catch (err) {
    console.error(`✗ Error minifying ${inputPath}:`, err.message);
  }
}

function minifyCSS(inputPath, outputPath) {
  try {
    const css = fs.readFileSync(inputPath, 'utf8');
    const result = new CleanCSS({
      level: 2,
      compatibility: 'ie11'
    }).minify(css);
    
    if (result.errors.length > 0) {
      console.error(`✗ CSS errors in ${inputPath}:`, result.errors);
      return;
    }
    
    const originalSize = fs.statSync(inputPath).size;
    fs.writeFileSync(outputPath, result.styles);
    const minifiedSize = result.styles.length;
    const savings = ((originalSize - minifiedSize) / originalSize * 100).toFixed(1);
    
    console.log(`✓ ${path.basename(inputPath)}`);
    console.log(`  ${(originalSize/1024).toFixed(1)}KB → ${(minifiedSize/1024).toFixed(1)}KB (${savings}% smaller)\n`);
  } catch (err) {
    console.error(`✗ Error minifying ${inputPath}:`, err.message);
  }
}

async function main() {
  console.log('🚀 Starting asset minification...\n');
  
  console.log('📦 Minifying JavaScript files...\n');
  for (const file of jsFiles) {
    const inputPath = path.join(__dirname, file);
    const outputPath = inputPath.replace('.js', '.min.js');
    await minifyJS(inputPath, outputPath);
  }
  
  console.log('\n🎨 Minifying CSS files...\n');
  for (const file of cssFiles) {
    const inputPath = path.join(__dirname, file);
    const outputPath = inputPath.replace('.css', '.min.css');
    minifyCSS(inputPath, outputPath);
  }
  
  console.log('✅ Asset minification complete!');
}

main();
