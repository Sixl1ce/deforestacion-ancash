/* ============================================================
   SLIDER.JS — Before/After Comparison Slider
   Blog/Vlog: Deforestación en Áncash, Perú
   ============================================================ */

const ComparisonSlider = (() => {
  'use strict';

  function init() {
    const sliders = document.querySelectorAll('.comparison-slider');

    sliders.forEach(slider => {
      const beforeImg = slider.querySelector('.comparison-slider__before');
      const handle = slider.querySelector('.comparison-slider__handle');
      let isDragging = false;

      // Ensure elements exist
      if (!beforeImg || !handle) return;

      const slide = (x) => {
        // Calculate percentage (0 to 100)
        const rect = slider.getBoundingClientRect();
        let percent = ((x - rect.left) / rect.width) * 100;

        // Constrain to 0-100 bounds
        percent = Math.max(0, Math.min(percent, 100));

        // Apply clip-path and handle position
        beforeImg.style.clipPath = `inset(0 ${100 - percent}% 0 0)`;
        handle.style.left = `${percent}%`;
      };

      // Mouse events
      slider.addEventListener('mousedown', (e) => {
        isDragging = true;
        slider.style.cursor = 'ew-resize';
        slide(e.clientX);
      });

      window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        slide(e.clientX);
      });

      window.addEventListener('mouseup', () => {
        isDragging = false;
        slider.style.cursor = 'ew-resize';
      });

      // Touch events
      slider.addEventListener('touchstart', (e) => {
        isDragging = true;
        slide(e.touches[0].clientX);
      });

      window.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        slide(e.touches[0].clientX);
        // Prevent default scrolling only when dragging the slider horizontally
        if (e.cancelable) e.preventDefault();
      }, { passive: false });

      window.addEventListener('touchend', () => {
        isDragging = false;
      });
    });
  }

  return { init };
})();
