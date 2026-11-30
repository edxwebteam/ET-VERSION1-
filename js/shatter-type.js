/**
 * ShatterType — Interactive Glass Shards Text (KLAPROOS)
 * Canvas-based physics particle/shard system:
 * - Assembles shards into crisp white bold text
 * - Cracks & shifts shards under cursor hover
 * - Shatters violently outward on click and re-assembles smoothly
 */

(function() {
  'use strict';

  function initShatterType() {
    const canvas = document.getElementById('shatterCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const stage = document.getElementById('shatterStage');
    
    // Config
    const TEXT = 'KLAPROOS';
    const BASE_FONT_SIZE = 110;
    const SHARD_SIZE = 6; // Grid step for text breakdown

    function getResponsiveFont() {
      const w = stage.offsetWidth || 1000;
      const h = stage.offsetHeight || 380;
      // "KLAPROOS" = 8 chars. Char width ≈ 0.58*FS, letter-spacing scales with FS.
      // Total width ≈ 8 * 0.58 * FS + 7 * (0.07 * FS) = 4.64*FS + 0.49*FS = 5.13*FS
      const widthBudget = (w - 24) / 5.13;
      const heightBudget = h * 0.55;
      let fs = Math.min(BASE_FONT_SIZE, widthBudget, heightBudget);
      return Math.max(36, Math.min(BASE_FONT_SIZE, fs));
    }

    let width = canvas.width = stage.offsetWidth || 1000;
    let height = canvas.height = stage.offsetHeight || 380;
    
    let shards = [];
    let mouse = { x: -1000, y: -1000, active: false };
    let isShattered = false;
    let animId = null;

    // Handle Resize
    function resize() {
      width = canvas.width = stage.offsetWidth || 1000;
      height = canvas.height = stage.offsetHeight || 380;
      createTextShards();
    }
    window.addEventListener('resize', resize);

    // Create Text Shards
    function createTextShards() {
      shards = [];
      
      // Offscreen canvas to sample text pixels
      const offCanvas = document.createElement('canvas');
      offCanvas.width = width;
      offCanvas.height = height;
      const offCtx = offCanvas.getContext('2d');

      // Draw crisp bold text on offscreen canvas
      const fontSize = getResponsiveFont();
      offCtx.fillStyle = '#FFFFFF';
      offCtx.font = `900 ${fontSize}px "Cinzel", "Playfair Display", "Times New Roman", serif`;
      offCtx.textAlign = 'center';
      offCtx.textBaseline = 'middle';
      offCtx.letterSpacing = (fontSize * 0.07) + 'px';
      offCtx.fillText(TEXT, width / 2, height / 2);

      const imageData = offCtx.getImageData(0, 0, width, height);
      const data = imageData.data;

      // Sample pixels to form shard particles
      for (let y = 0; y < height; y += SHARD_SIZE) {
        for (let x = 0; x < width; x += SHARD_SIZE) {
          const index = (y * width + x) * 4;
          const alpha = data[index + 3];

          if (alpha > 128) {
            // Target original position
            const tx = x;
            const ty = y;

            // Random initial scatter position for assembly effect
        const scatter = Math.min(width, height) * 0.35;
        const rx = tx + (Math.random() - 0.5) * scatter;
        const ry = ty + (Math.random() - 0.5) * scatter;

            shards.push({
              x: rx,
              y: ry,
              tx: tx,
              ty: ty,
              vx: 0,
              vy: 0,
              angle: (Math.random() - 0.5) * 0.4,
              vAngle: 0,
              size: SHARD_SIZE + (Math.random() * 2 - 1),
              opacity: 0.9 + Math.random() * 0.1
            });
          }
        }
      }
    }

    // Mouse Events
    stage.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    });

    stage.addEventListener('mouseleave', () => {
      mouse.active = false;
      mouse.x = -1000;
      mouse.y = -1000;
    });

    // Click to Shatter
    stage.addEventListener('click', () => {
      shards.forEach(s => {
        const dx = s.x - mouse.x;
        const dy = s.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (Math.random() * 15 + 10) / (dist * 0.05 + 1);

        s.vx += (dx / dist) * force * 1.5;
        s.vy += (dy / dist) * force * 1.5;
        s.vAngle += (Math.random() - 0.5) * 0.5;
      });
    });

    // Render & Physics Loop
    function render() {
      ctx.clearRect(0, 0, width, height);

      // Subtle glass sheen on dark background
      const grad = ctx.createRadialGradient(width / 2, height / 2, 50, width / 2, height / 2, width / 1.5);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.03)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < shards.length; i++) {
        const s = shards[i];

        // Hover crack displacement
        if (mouse.active) {
          const dx = s.x - mouse.x;
          const dy = s.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const maxDist = 90;

          if (dist < maxDist) {
            const push = (1 - dist / maxDist) * 12;
            s.vx += (dx / dist) * push * 0.15;
            s.vy += (dy / dist) * push * 0.15;
            s.vAngle += (Math.random() - 0.5) * 0.05;
          }
        }

        // Spring force back to home position (tx, ty)
        const homeDx = s.tx - s.x;
        const homeDy = s.ty - s.y;
        
        s.vx += homeDx * 0.03; // stiffness
        s.vy += homeDy * 0.03;

        // Damping / Friction
        s.vx *= 0.88;
        s.vy *= 0.88;
        s.vAngle *= 0.85;

        // Position update
        s.x += s.vx;
        s.y += s.vy;
        s.angle += s.vAngle;

        // Render Shard (Glass Fragment)
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);

        // White shard fill with glass glow on dark bg
        ctx.fillStyle = `rgba(255, 255, 255, ${s.opacity})`;
        ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
        ctx.shadowBlur = 6;

        // Draw geometric shard polygon
        ctx.beginPath();
        ctx.moveTo(-s.size / 2, -s.size / 2);
        ctx.lineTo(s.size / 2 + 1, -s.size / 2);
        ctx.lineTo(s.size / 2, s.size / 2 + 1);
        ctx.lineTo(-s.size / 2 - 1, s.size / 2);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    }

    // Initialize
    createTextShards();
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initShatterType);
  } else {
    initShatterType();
  }
})();
