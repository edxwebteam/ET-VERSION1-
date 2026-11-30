const fs = require('fs');
const path = require('path');

const gaOptimizationSnippet = `<!-- Deferred Google Analytics 4 -->
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-PQC8L6VP70');
    
    function loadGA() {
      if (window.gaLoaded) return;
      window.gaLoaded = true;
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=G-PQC8L6VP70';
      document.head.appendChild(s);
    }
    if (document.readyState === 'complete') {
      setTimeout(loadGA, 1500);
    } else {
      window.addEventListener('load', function() { setTimeout(loadGA, 1500); });
    }
  </script>`;

function updateGAInHtml(filePath) {
  if (!fs.existsSync(filePath)) return;
  let html = fs.readFileSync(filePath, 'utf8');

  // Replace standard GA block with deferred GA block
  const oldGaRegex = /<!-- Google Analytics 4 -->[\s\S]*?<script async src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-PQC8L6VP70"><\/script>[\s\S]*?<\/script>/;
  
  if (oldGaRegex.test(html)) {
    html = html.replace(oldGaRegex, gaOptimizationSnippet);
    fs.writeFileSync(filePath, html, 'utf8');
    console.log(`✓ Updated GA4 in: ${filePath}`);
  }
}

const htmlFiles = [
  'index.html', 'service.html', 'about.html', 'consultation.html',
  'nl/index.html', 'nl/service.html', 'nl/about.html', 'nl/consultation.html',
  'en/index.html', 'en/service.html', 'en/about.html', 'en/consultation.html',
  'fa/index.html', 'fa/service.html', 'fa/about.html', 'fa/consultation.html'
];

htmlFiles.forEach(f => updateGAInHtml(path.join(__dirname, f)));
console.log('--- GA4 Optimization Complete ---');
