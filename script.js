// Accessibility helpers
// Update year automatically
(function(){
  var yearEl = document.getElementById('year');
  if(yearEl) yearEl.textContent = new Date().getFullYear();

  // Enable keyboard focus styles for keyboard users only
  function handleFirstTab(e) {
    if (e.key === 'Tab') {
      document.documentElement.classList.add('user-is-tabbing');
      window.removeEventListener('keydown', handleFirstTab);
    }
  }
  window.addEventListener('keydown', handleFirstTab);
})();

// Mobile navigation toggle behavior
(function(){
  var navToggle = document.getElementById('navToggle');
  var nav = document.getElementById('primary-navigation');
  function openNav(){
    document.body.classList.add('nav-open');
    if(navToggle){
      navToggle.setAttribute('aria-expanded','true');
      navToggle.setAttribute('aria-label','Close navigation');
    }
  }
  function closeNav(){
    document.body.classList.remove('nav-open');
    if(navToggle){
      navToggle.setAttribute('aria-expanded','false');
      navToggle.setAttribute('aria-label','Open navigation');
    }
  }
  // Expose toggleMenu globally for external calls/testing
  function toggleMenu(){
    if(document.body.classList.contains('nav-open')){
      closeNav();
    } else {
      openNav();
    }
  }
  window.toggleMenu = toggleMenu;
  if(navToggle){
    navToggle.addEventListener('click', toggleMenu);

    // Close nav when a link is activated (useful for single-page navigation)
    if(nav){
      var links = nav.querySelectorAll('a');
      links.forEach(function(a){
        a.addEventListener('click', function(){ closeNav(); });
      });
    }

    // Close nav on ESC
    window.addEventListener('keydown', function(e){
      if(e.key === 'Escape' || e.key === 'Esc'){
        closeNav();
      }
    });
  }
})();

// Smooth scrolling for internal anchor links (fallbacks to native CSS where supported)
(function(){
  // Apply JS smooth scroll for browsers that may not support CSS scroll-behavior
  function supportsNativeSmoothScroll(){
    return 'scrollBehavior' in document.documentElement.style;
  }

  document.querySelectorAll('a[href^="#"]').forEach(function(anchor){
    // ignore anchors that are just '#'
    var href = anchor.getAttribute('href');
    if(!href || href === '#') return;

    anchor.addEventListener('click', function(e){
      var targetId = href.slice(1);
      var target = document.getElementById(targetId);
      if(target){
        e.preventDefault();
        try{
          if(supportsNativeSmoothScroll()){
            target.scrollIntoView({behavior:'smooth', block:'start'});
          } else {
            // Polyfill-like behavior: animate scroll
            var targetY = target.getBoundingClientRect().top + window.pageYOffset;
            window.scrollTo({ top: targetY, behavior: 'smooth' });
          }
        }catch(err){
          // fallback: instant jump
          window.location.hash = href;
        }
      }
    });
  });
})();

// Contact form client-side submit handler with real-time validation (accessible)
(function(){
  var form = document.getElementById('contactForm');
  var status = document.getElementById('contactStatus');

  if(!form) return;

  function createErrorNode(input){
    if(!input) return null;
    var id = (input.id ? input.id : ('field-' + Math.random().toString(36).slice(2,8))) + 'Error';
    var existing = document.getElementById(id);
    if(existing) return existing;
    var el = document.createElement('div');
    el.className = 'field-error';
    el.id = id;
    el.setAttribute('aria-live','polite');
    // associate for screen readers
    try{ input.setAttribute('aria-describedby', id); }catch(e){}

    // Insert after the closest .form-row or after the input itself
    var container = input.closest ? input.closest('.form-row') : null;
    if(!container) container = input.parentNode;
    if(container && container.parentNode){
      if(container.nextSibling) container.parentNode.insertBefore(el, container.nextSibling);
      else container.parentNode.appendChild(el);
    } else {
      input.parentNode.appendChild(el);
    }
    return el;
  }

  function validateField(input){
    if(!input) return true;
    var value = (input.value || '').trim();
    var msg = '';
    // reset any HTML5 custom validity
    try{ input.setCustomValidity(''); }catch(e){}

    if(!value){
      msg = 'Please complete this field.';
    } else if(input.type === 'email'){
      var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if(!re.test(value)) msg = 'Please enter a valid email address.';
    } else if(input.tagName && input.tagName.toLowerCase() === 'textarea'){
      if(value.length < 10) msg = 'Please enter a message (at least 10 characters).';
    }

    var err = createErrorNode(input);
    if(msg){
      input.classList.add('invalid');
      input.setAttribute('aria-invalid','true');
      if(err) err.textContent = msg;
      return false;
    } else {
      input.classList.remove('invalid');
      input.removeAttribute('aria-invalid');
      if(err) err.textContent = '';
      return true;
    }
  }

  var controls = form.querySelectorAll('input[name], textarea[name]');
  controls.forEach(function(ctrl){
    // on input provide realtime feedback
    ctrl.addEventListener('input', function(){
      validateField(ctrl);
      if(status) status.textContent = '';
    });
    ctrl.addEventListener('blur', function(){ validateField(ctrl); });
  });

  form.addEventListener('submit', function(e){
    e.preventDefault();
    if(status) status.textContent = '';

    var allValid = true;
    var firstInvalid = null;
    controls.forEach(function(c){
      var ok = validateField(c);
      if(!ok){ allValid = false; if(!firstInvalid) firstInvalid = c; }
    });

    if(!allValid){
      if(status) status.textContent = 'Please correct the highlighted fields.';
      if(firstInvalid){ firstInvalid.focus(); }
      return;
    }

    var data = new FormData(form);
    var action = form.getAttribute('action') || '';

    fetch(action, {
      method: form.method || 'POST',
      body: data,
      headers: { 'Accept': 'application/json' }
    }).then(function(response){
      if(response.ok){
        if(status) status.textContent = 'Thank you — your message has been sent.';
        form.reset();
        // clear errors and invalid state
        controls.forEach(function(c){
          c.classList.remove('invalid');
          c.removeAttribute('aria-invalid');
          var err = document.getElementById((c.id||'') + 'Error');
          if(err) err.textContent = '';
        });
      } else {
        response.json().then(function(json){
          var msg = (json && json.error) ? json.error : 'There was a problem sending your message.';
          if(status) status.textContent = msg;
        }).catch(function(){ if(status) status.textContent = 'There was a problem sending your message.'; });
      }
    }).catch(function(){ if(status) status.textContent = 'Network error. Please try again later.'; });
  });

})();

// Project filtering and lightbox
(function(){
  // filterProjects: show/hide project articles by category
  function filterProjects(category){
    var projects = document.querySelectorAll('.project');
    projects.forEach(function(p){
      var cat = p.getAttribute('data-category') || '';
      if(category === 'all' || category === cat){
        p.style.display = '';
      } else {
        p.style.display = 'none';
      }
    });

    // update aria-pressed on buttons
    var buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(function(b){
      var f = b.getAttribute('data-filter');
      b.setAttribute('aria-pressed', f === category ? 'true' : 'false');
    });

    // Announce number of visible projects for accessibility, include category name when possible
    try{
      var statusEl = document.getElementById('projectsStatus');
      if(statusEl){
        var visibleCount = 0;
        projects.forEach(function(p){ if(p.style.display !== 'none') visibleCount++; });
        var total = projects.length || 0;
        var label = 'All projects';
        var btn = document.querySelector('.filter-btn[data-filter="' + category + '"]');
        if(btn) label = btn.textContent || label;
        if(category === 'all'){
          statusEl.textContent = visibleCount + ' of ' + total + ' projects shown.';
        } else {
          statusEl.textContent = visibleCount + ' of ' + total + ' projects shown in ' + label + '.';
        }
      }
    }catch(e){ /* ignore */ }
  }
  window.filterProjects = filterProjects;

  // wire up filter buttons
  var filterBar = document.querySelector('.projects-filters');
  if(filterBar){
    filterBar.addEventListener('click', function(e){
      var btn = e.target.closest('.filter-btn');
      if(!btn) return;
      var cat = btn.getAttribute('data-filter') || 'all';
      filterProjects(cat);
    });
  }

  // Lightbox
  var lightbox = document.getElementById('lightbox');
  var lightboxImage = document.getElementById('lightboxImage');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lightboxClose = document.getElementById('lightboxClose');
  var lightboxDetails = document.getElementById('lightboxDetails');
  var _previouslyFocused = null;
  var _lightboxKeyHandler = null;

  function openLightbox(src, alt, caption, projectBodyNode){
    if(!lightbox) return;
    // store previously focused element to restore focus on close
    try{ _previouslyFocused = document.activeElement; }catch(e){ _previouslyFocused = null; }
    lightboxImage.src = src;
    lightboxImage.alt = alt || '';
    lightboxCaption.textContent = caption || '';
    // clear previous details
    if(lightboxDetails) lightboxDetails.innerHTML = '';
    // if a project body node was provided, clone it and append to the details area
    if(projectBodyNode && lightboxDetails){
      try{
        var clone = projectBodyNode.cloneNode(true);
        clone.classList.add('lightbox-project-body');
        // remove any ids inside the clone to avoid duplicates
        clone.querySelectorAll('[id]').forEach(function(n){ n.removeAttribute('id'); });
        lightboxDetails.appendChild(clone);
      }catch(e){ /* ignore cloning errors */ }
    }
    lightbox.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
    // focus close button for accessibility
    if(lightboxClose) lightboxClose.focus();

    // add focus trap inside the lightbox
    _lightboxKeyHandler = function(e){
      if(e.key !== 'Tab') return;
      var focusables = lightbox.querySelectorAll('a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])');
      focusables = Array.prototype.filter.call(focusables, function(f){ return f.offsetParent !== null; });
      if(!focusables || focusables.length === 0) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if(e.shiftKey){
        if(document.activeElement === first){
          e.preventDefault();
          last.focus();
        }
      } else {
        if(document.activeElement === last){
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', _lightboxKeyHandler);
  }

  function closeLightbox(){
    if(!lightbox) return;
    lightbox.setAttribute('aria-hidden','true');
    lightboxImage.src = '';
    lightboxCaption.textContent = '';
    document.body.style.overflow = '';
    // remove focus trap
    if(_lightboxKeyHandler) window.removeEventListener('keydown', _lightboxKeyHandler);
    _lightboxKeyHandler = null;
    // restore focus to previous element
    try{ if(_previouslyFocused && typeof _previouslyFocused.focus === 'function') _previouslyFocused.focus(); }catch(e){}
  }

  // attach click handlers to project images
  document.querySelectorAll('.project-image').forEach(function(img){
    img.addEventListener('click', function(){
      var src = img.getAttribute('src');
      var alt = img.getAttribute('alt');
      var fig = img.closest('figure');
      var cap = '';
      if(fig){
        var fc = fig.querySelector('figcaption');
        if(fc) cap = fc.textContent || '';
      }
      // find the related project body to display in the lightbox
      var projectEl = img.closest('.project');
      var bodyNode = projectEl ? projectEl.querySelector('.project-body') : null;
      openLightbox(src, alt, cap, bodyNode);
    });
    // make keyboard accessible
    img.setAttribute('tabindex','0');
    img.addEventListener('keydown', function(e){
      if(e.key === 'Enter' || e.key === ' '){
        e.preventDefault();
        img.click();
      }
    });
  });

  if(lightboxClose){
    lightboxClose.addEventListener('click', closeLightbox);
  }
  if(lightbox){
    lightbox.addEventListener('click', function(e){
      if(e.target === lightbox) closeLightbox();
    });
  }
  window.addEventListener('keydown', function(e){
    if(e.key === 'Escape' || e.key === 'Esc'){
      // close lightbox if open
      if(lightbox && lightbox.getAttribute('aria-hidden') === 'false'){
        closeLightbox();
      }
    }
  });

  // initialize default filter
  filterProjects('all');

})();
