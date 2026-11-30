/**
 * Persian Before/After Navigation Enhancement
 * Updates navigation button titles dynamically
 */

(function() {
  'use strict';
  
  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  
  function init() {
    const prevBtn = document.getElementById('baNavPrev');
    const nextBtn = document.getElementById('baNavNext');
    const prevTitle = document.getElementById('baPrevTitle');
    const nextTitle = document.getElementById('baNextTitle');
    
    if (!prevBtn || !nextBtn || !prevTitle || !nextTitle) {
      console.warn('Navigation buttons not found');
      return;
    }
    
    // Get all project data from thumbnails
    const projects = Array.from(document.querySelectorAll('.ba-thumb')).map(thumb => ({
      index: parseInt(thumb.dataset.index),
      title: thumb.dataset.title || '',
      category: thumb.dataset.cat || ''
    }));
    
    if (projects.length === 0) {
      console.warn('No projects found');
      return;
    }
    
    let currentIndex = 0;
    
    // Update button titles
    function updateNavButtons() {
      const prevIndex = currentIndex === 0 ? projects.length - 1 : currentIndex - 1;
      const nextIndex = currentIndex === projects.length - 1 ? 0 : currentIndex + 1;
      
      prevTitle.textContent = projects[prevIndex].title;
      nextTitle.textContent = projects[nextIndex].title;
      
      // Update aria labels
      prevBtn.setAttribute('aria-label', `پروژه قبلی: ${projects[prevIndex].title}`);
      nextBtn.setAttribute('aria-label', `پروژه بعدی: ${projects[nextIndex].title}`);
    }
    
    // Navigate to previous project
    function gotoPrevProject() {
      currentIndex = currentIndex === 0 ? projects.length - 1 : currentIndex - 1;
      loadProject(currentIndex);
      updateNavButtons();
    }
    
    // Navigate to next project
    function gotoNextProject() {
      currentIndex = currentIndex === projects.length - 1 ? 0 : currentIndex + 1;
      loadProject(currentIndex);
      updateNavButtons();
    }
    
    // Load project images and info
    function loadProject(index) {
      const thumb = document.querySelector(`.ba-thumb[data-index="${index}"]`);
      if (!thumb) return;
      
      const beforeImg = document.getElementById('baImgBefore');
      const afterImg = document.getElementById('baImgAfter');
      const stage = document.getElementById('baStage');
      
      if (!beforeImg || !afterImg) return;
      
      // Update images
      beforeImg.src = thumb.dataset.before;
      beforeImg.alt = thumb.dataset.altBefore || 'پروژه قبل از بازسازی';
      
      afterImg.src = thumb.dataset.after;
      afterImg.alt = thumb.dataset.altAfter || 'پروژه بعد از بازسازی';
      
      // Update active thumbnail
      document.querySelectorAll('.ba-thumb').forEach(t => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      
      thumb.classList.add('is-active');
      thumb.setAttribute('aria-selected', 'true');
      
      // Add fade effect
      if (stage) {
        stage.style.opacity = '0.5';
        setTimeout(() => {
          stage.style.opacity = '1';
        }, 100);
      }
    }
    
    // Event listeners
    prevBtn.addEventListener('click', gotoPrevProject);
    nextBtn.addEventListener('click', gotoNextProject);
    
    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
      if (e.key === 'ArrowLeft') {
        // In RTL, left arrow should go to next
        gotoNextProject();
      } else if (e.key === 'ArrowRight') {
        // In RTL, right arrow should go to previous
        gotoPrevProject();
      }
    });
    
    // Initialize: always default to project 1 (index 0)
    loadProject(0);
    updateNavButtons();
    
    // Listen to thumbnail clicks to update current index
    document.querySelectorAll('.ba-thumb').forEach(thumb => {
      thumb.addEventListener('click', function() {
        currentIndex = parseInt(this.dataset.index);
        updateNavButtons();
      });
    });
    
    // Swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;
    
    const stage = document.getElementById('baStage');
    if (stage) {
      stage.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });
      
      stage.addEventListener('touchend', function(e) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
      }, { passive: true });
    }
    
    function handleSwipe() {
      const swipeThreshold = 50;
      const diff = touchStartX - touchEndX;
      
      if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
          // Swipe left - next project (RTL)
          gotoNextProject();
        } else {
          // Swipe right - previous project (RTL)
          gotoPrevProject();
        }
      }
    }
  }
})();
