(function() {
  'use strict';
  
  let hintMode = false;
  let moveMode = false;
  let hintInput = '';
  let hints = [];
  let scrollStep = 100;
  let modeIndicator = null;
  
  const HINT_CHARS = 'asdfghjkl';

  // Update mode indicator
  function updateModeIndicator() {
    if (!modeIndicator) {
      modeIndicator = document.createElement('div');
      modeIndicator.className = 'mode-indicator';
      document.body.appendChild(modeIndicator);
    }

    // Remove all mode classes
    modeIndicator.classList.remove('normal', 'hint', 'move');

    // Add appropriate class and text
    if (hintMode) {
      modeIndicator.classList.add('hint');
      modeIndicator.textContent = 'HINT';
    } else if (moveMode) {
      modeIndicator.classList.add('move');
      modeIndicator.textContent = 'MOVE';
    } else {
      modeIndicator.classList.add('normal');
      modeIndicator.textContent = 'NORMAL';
    }
  }
  
  // Generate hint labels
  function generateHintLabels(count) {
    const labels = [];
    let length = 1;
    
    while (labels.length < count) {
      const base = HINT_CHARS.length;
      const possibleLabels = Math.pow(base, length);
      
      for (let i = 0; i < possibleLabels && labels.length < count; i++) {
        let label = '';
        let num = i;
        for (let j = 0; j < length; j++) {
          label = HINT_CHARS[num % base] + label;
          num = Math.floor(num / base);
        }
        labels.push(label);
      }
      length++;
    }
    
    return labels;
  }
  
  // Get clickable elements
  function getClickableElements() {
    const elements = [];
    const selectors = [
      'a[href]',
      'button',
      'input[type="button"]',
      'input[type="submit"]',
      'input[type="checkbox"]',
      'input[type="radio"]',
      'select',
      'textarea',
      'input[type="text"]',
      'input[type="email"]',
      'input[type="password"]',
      'input[type="search"]',
      '[onclick]',
      '[role="button"]',
      '[role="link"]',
      '[tabindex]'
    ];
    
    const allElements = document.querySelectorAll(selectors.join(','));
    
    allElements.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && 
          rect.top < window.innerHeight && rect.bottom > 0 &&
          rect.left < window.innerWidth && rect.right > 0) {
        elements.push(el);
      }
    });
    
    return elements;
  }
  
  // Show hints
  function showHints(newTab = false) {
    clearHints();
    hintMode = true;
    hintInput = '';
    updateModeIndicator();
    
    const elements = getClickableElements();
    const labels = generateHintLabels(elements.length);
    
    elements.forEach((el, i) => {
      const rect = el.getBoundingClientRect();
      const hint = document.createElement('div');
      hint.className = 'kbd-hint';
      hint.textContent = labels[i];
      hint.style.left = (rect.left + window.scrollX) + 'px';
      hint.style.top = (rect.top + window.scrollY) + 'px';
      
      document.body.appendChild(hint);
      
      hints.push({
        label: labels[i],
        element: el,
        hint: hint,
        newTab: newTab
      });
    });
  }
  
  // Clear hints
  function clearHints() {
    hints.forEach(h => {
      if (h.hint && h.hint.parentNode) {
        h.hint.parentNode.removeChild(h.hint);
      }
    });
    hints = [];
    hintMode = false;
    hintInput = '';
    updateModeIndicator();
  }

  // Toggle move mode
  function toggleMoveMode() {
    moveMode = !moveMode;
    updateModeIndicator();
  }
  
  // Update hints based on input
  function updateHints() {
    // Filter the hints that still match the current input
    const matching = hints.filter(h => h.label.startsWith(hintInput));

    // ---- show / hide ------------------------------------------------
    hints.forEach(h => {
        if (h.label.startsWith(hintInput)) {
            h.hint.style.display = 'block';
            // show only the *remaining* part of the label
            const rest = h.label.substring(hintInput.length);
            h.hint.textContent = rest || h.label;               // full label when nothing left
            h.hint.className = rest ? 'kbd-hint kbd-hint-active' : 'kbd-hint';
        } else {
            h.hint.style.display = 'none';
        }
    });

    // ---- auto-activate when only ONE hint remains -------------------
    if (matching.length === 1) {
        activateHint(matching[0]);
    }
  }
  // Activate a hint
  function activateHint(hint) {
    if (hint.newTab) {
        if (hint.element.href) {
            window.open(hint.element.href, '_blank');
        }
    } else {
        hint.element.click();
        if (hint.element.tagName === 'INPUT' || hint.element.tagName === 'TEXTAREA') {
            hint.element.focus();
        }
    }
    clearHints();
  }

  // Smooth scroll
  function smoothScroll(direction, amount) {
    const startPos = window.scrollY;
    const endPos = startPos + (direction * amount);
    
    window.scrollTo({
      top: endPos,
      behavior: 'smooth'
    });
  }
  
  // Keyboard handler
  document.addEventListener('keydown', (e) => {
    // console.log('Key pressed:', e.key, 'altKey:', e.altKey, 'ctrlKey:', e.ctrlKey, 'metaKey:', e.metaKey);
    
    // Hint mode has highest priority
    if (hintMode) {
        e.preventDefault();

        if (e.key === 'Escape') {
            clearHints();

        } else if (e.key === 'Backspace') {
            hintInput = hintInput.slice(0, -1);
            updateHints();

        } else if (e.key === 'Enter') {
            // Activate the *first* hint that exactly matches what was typed
            const exact = hints.find(h => h.label === hintInput);
            if (exact) activateHint(exact);
            else clearHints();               // nothing matched → cancel

        } else if (HINT_CHARS.includes(e.key.toLowerCase())) {
            hintInput += e.key.toLowerCase();
            updateHints();
        }
        return;
    }

    // Normal mode - only handle special shortcuts with Option modifier
    if (e.altKey) {
      switch(e.key) {
        case 'ƒ': // Alt + f
          e.preventDefault();
          showHints(false);
          break;
          
        case 'Ï': // Alt + Shift + f
          e.preventDefault();
          showHints(true);
          break;
          
        case '√': // Alt + v
          e.preventDefault();
          toggleMoveMode();
          break;
      }
      return;
    }

    // Move mode - handle movement keys
    if (moveMode && !e.ctrlKey && !e.altKey && !e.metaKey) {
      switch(e.key) {
        case 'j':
          e.preventDefault();
          smoothScroll(1, scrollStep);
          break;
          
        case 'k':
          e.preventDefault();
          smoothScroll(-1, scrollStep);
          break;
          
        case 'd':
          e.preventDefault();
          smoothScroll(1, window.innerHeight / 2);
          break;
          
        case 'u':
          e.preventDefault();
          smoothScroll(-1, window.innerHeight / 2);
          break;
          
        case 'g':
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          break;
          
        case 'G':
          e.preventDefault();
          window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
          break;
          
        case 'h':
          e.preventDefault();
          window.history.back();
          break;
          
        case 'l':
          e.preventDefault();
          window.history.forward();
          break;
          
        case 'r':
          e.preventDefault();
          location.reload();
          break;
          
        case 'Escape':
          toggleMoveMode();
          break;
      }
      return;
    }
  });

  // Initialize mode indicator
  updateModeIndicator();
})();
