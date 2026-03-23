/**
 * Sunify Theme — base.js
 * Handles: header scroll, mobile nav, search, quick add, wishlist,
 * product gallery, cart updates, scroll reveal animations.
 */

(function () {
  'use strict';

  /* =========================================================
     UTILITIES
  ========================================================= */

  function $(selector, context) {
    return (context || document).querySelector(selector);
  }

  function $$(selector, context) {
    return Array.from((context || document).querySelectorAll(selector));
  }

  function on(el, event, handler, options) {
    if (el) el.addEventListener(event, handler, options || false);
  }

  function off(el, event, handler) {
    if (el) el.removeEventListener(event, handler);
  }

  function trapFocus(element) {
    const focusable = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', element);
    if (!focusable.length) return;
    const first = focusable[0];
    const last  = focusable[focusable.length - 1];

    function handleTab(e) {
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    on(element, 'keydown', handleTab);
    return function () { off(element, 'keydown', handleTab); };
  }

  function debounce(fn, delay) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  function formatMoney(cents, format) {
    const amount = (cents / 100).toFixed(2);
    return format ? format.replace('{{amount}}', amount) : '$' + amount;
  }

  /* =========================================================
     TOAST NOTIFICATION
  ========================================================= */

  let toastTimeout;

  function showToast(message, duration) {
    duration = duration || 2800;
    let toast = $('#sunify-toast');

    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'sunify-toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    clearTimeout(toastTimeout);

    requestAnimationFrame(function () {
      toast.classList.add('is-visible');
    });

    toastTimeout = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, duration);
  }

  /* =========================================================
     HEADER — STICKY / TRANSPARENT SCROLL BEHAVIOUR
  ========================================================= */

  function initHeader() {
    const header = $('#shopify-section-header');
    if (!header) return;

    const isTransparent = header.querySelector('[data-transparent="true"]') !== null;
    const SCROLL_THRESHOLD = 60;

    function updateHeader() {
      const scrolled = window.scrollY > SCROLL_THRESHOLD;
      header.classList.toggle('is-scrolled', scrolled);
    }

    if (isTransparent) {
      on(window, 'scroll', debounce(updateHeader, 10), { passive: true });
      updateHeader();
    }
  }

  /* =========================================================
     MOBILE NAVIGATION
  ========================================================= */

  function initMobileNav() {
    const hamburger = $('.header-hamburger');
    const nav       = $('#mobile-nav');
    const overlay   = $('#mobile-nav-overlay');
    const closeBtn  = $('.mobile-nav-close');

    if (!hamburger || !nav) return;

    let releaseFocus;

    function openNav() {
      nav.classList.add('is-open');
      nav.setAttribute('aria-hidden', 'false');
      overlay && overlay.classList.add('is-open');
      overlay && overlay.setAttribute('aria-hidden', 'false');
      hamburger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      releaseFocus = trapFocus(nav);
      closeBtn && closeBtn.focus();
    }

    function closeNav() {
      nav.classList.remove('is-open');
      nav.setAttribute('aria-hidden', 'true');
      overlay && overlay.classList.remove('is-open');
      overlay && overlay.setAttribute('aria-hidden', 'true');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      releaseFocus && releaseFocus();
      hamburger.focus();
    }

    on(hamburger, 'click', openNav);
    on(closeBtn, 'click', closeNav);
    on(overlay, 'click', closeNav);

    on(document, 'keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) closeNav();
    });

    // Sub-menu accordion
    $$('.mobile-nav-toggle-children').forEach(function (toggle) {
      on(toggle, 'click', function () {
        const expanded = this.getAttribute('aria-expanded') === 'true';
        const parent   = this.closest('.mobile-nav-item');
        const children = parent && parent.querySelector('.mobile-nav-children');

        this.setAttribute('aria-expanded', String(!expanded));
        if (children) {
          children.classList.toggle('is-open', !expanded);
          children.setAttribute('aria-hidden', String(expanded));
        }
      });
    });
  }

  /* =========================================================
     SEARCH TOGGLE
  ========================================================= */

  function initSearch() {
    const toggle   = $('.search-toggle');
    const searchBar = $('#search-bar');
    const closeBtn  = $('.search-close');
    const input     = searchBar && searchBar.querySelector('.search-input');

    if (!toggle || !searchBar) return;

    function openSearch() {
      searchBar.classList.add('is-open');
      searchBar.setAttribute('aria-hidden', 'false');
      toggle.setAttribute('aria-expanded', 'true');
      input && setTimeout(() => input.focus(), 50);
    }

    function closeSearch() {
      searchBar.classList.remove('is-open');
      searchBar.setAttribute('aria-hidden', 'true');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    }

    on(toggle, 'click', function () {
      searchBar.classList.contains('is-open') ? closeSearch() : openSearch();
    });

    on(closeBtn, 'click', closeSearch);

    on(document, 'keydown', function (e) {
      if (e.key === 'Escape' && searchBar.classList.contains('is-open')) closeSearch();
    });
  }

  /* =========================================================
     SCROLL REVEAL
  ========================================================= */

  function initScrollReveal() {
    const elements = $$('.reveal, .section-header, .product-card');

    if (!elements.length) return;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px'
      });

      elements.forEach(function (el) {
        el.classList.add('reveal');
        observer.observe(el);
      });
    } else {
      elements.forEach(function (el) {
        el.classList.add('is-revealed');
      });
    }
  }

  /* =========================================================
     PRODUCT GALLERY (on product page)
  ========================================================= */

  function initProductGallery() {
    const gallery = $('.product-gallery');
    if (!gallery) return;

    const mainImage = gallery.querySelector('.product-gallery__main img');
    const thumbs    = $$('.product-gallery__thumb', gallery);

    thumbs.forEach(function (thumb) {
      on(thumb, 'click', function () {
        const src    = this.getAttribute('data-src')    || this.querySelector('img')?.src;
        const srcset = this.getAttribute('data-srcset') || this.querySelector('img')?.srcset;

        if (mainImage && src) {
          mainImage.src    = src;
          if (srcset) mainImage.srcset = srcset;
          mainImage.alt    = this.querySelector('img')?.alt || '';
        }

        thumbs.forEach(t => t.classList.remove('is-active'));
        this.classList.add('is-active');
      });

      on(thumb, 'keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.click();
        }
      });
    });
  }

  /* =========================================================
     VARIANT PICKER (on product page)
  ========================================================= */

  function initVariantPicker() {
    const forms = $$('.product-add-to-cart-form');

    forms.forEach(function (form) {
      const variantBtns = $$('.variant-btn', form);
      const hiddenInput = form.querySelector('input[name="id"]');
      const atcBtn      = form.querySelector('.btn--atc');

      variantBtns.forEach(function (btn) {
        on(btn, 'click', function () {
          if (this.classList.contains('is-unavailable')) return;

          const group = this.closest('[data-option-index]');
          if (group) {
            $$('.variant-btn', group).forEach(b => b.classList.remove('is-active'));
          } else {
            variantBtns.forEach(b => b.classList.remove('is-active'));
          }

          this.classList.add('is-active');

          const variantId = this.getAttribute('data-variant-id');
          if (variantId && hiddenInput) {
            hiddenInput.value = variantId;
          }

          // Update price display
          const price         = this.getAttribute('data-price');
          const comparePrice  = this.getAttribute('data-compare-price');
          const available     = this.getAttribute('data-available') !== 'false';
          const priceEl       = form.closest('.product-info')?.querySelector('.product-price');
          const comparePriceEl = form.closest('.product-info')?.querySelector('.product-price--compare');

          if (priceEl && price) {
            priceEl.textContent = formatMoney(parseInt(price));
            priceEl.classList.toggle('product-price--sale', !!comparePrice);
          }

          if (comparePriceEl) {
            if (comparePrice) {
              comparePriceEl.textContent = formatMoney(parseInt(comparePrice));
              comparePriceEl.style.display = '';
            } else {
              comparePriceEl.style.display = 'none';
            }
          }

          if (atcBtn) {
            atcBtn.disabled = !available;
            atcBtn.textContent = available
              ? (window.variantStrings?.addToCart || 'Add to Cart')
              : (window.variantStrings?.soldOut    || 'Sold Out');
          }
        });
      });
    });
  }

  /* =========================================================
     QUANTITY SELECTOR
  ========================================================= */

  function initQuantitySelectors() {
    $$('.quantity-input-group').forEach(function (group) {
      const input   = group.querySelector('.quantity-input');
      const minusBtn = group.querySelector('.quantity-btn--minus');
      const plusBtn  = group.querySelector('.quantity-btn--plus');

      if (!input) return;

      on(minusBtn, 'click', function () {
        const current = parseInt(input.value) || 1;
        if (current > 1) {
          input.value = current - 1;
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });

      on(plusBtn, 'click', function () {
        const current = parseInt(input.value) || 1;
        const max     = parseInt(input.max) || Infinity;
        if (current < max) {
          input.value = current + 1;
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });

      on(input, 'change', function () {
        let val = parseInt(this.value);
        if (isNaN(val) || val < 1) val = 1;
        this.value = val;
      });
    });
  }

  /* =========================================================
     QUICK ADD TO CART
  ========================================================= */

  function initQuickAdd() {
    on(document, 'click', function (e) {
      const btn = e.target.closest('.quick-add-btn[data-product-id]');
      if (!btn) return;

      e.preventDefault();
      const variantId = btn.getAttribute('data-product-id');
      if (!variantId) return;

      btn.disabled = true;
      btn.textContent = 'Adding...';

      const formData = new FormData();
      formData.append('id', variantId);
      formData.append('quantity', '1');

      fetch(window.routes?.cart_add_url || '/cart/add.js', {
        method: 'POST',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
        body: formData
      })
        .then(function (res) {
          if (!res.ok) throw new Error('Network response was not ok');
          return res.json();
        })
        .then(function (item) {
          showToast('Added to cart!');
          updateCartCount();

          btn.disabled = false;
          btn.innerHTML = 'Added ✓';

          setTimeout(function () {
            btn.innerHTML = '<span>Quick Add</span>';
          }, 2000);
        })
        .catch(function (err) {
          console.error('Quick add error:', err);
          showToast('Could not add item. Please try again.');
          btn.disabled = false;
          btn.innerHTML = '<span>Quick Add</span>';
        });
    });
  }

  /* =========================================================
     ADD TO CART FORM (product page)
  ========================================================= */

  function initAddToCartForms() {
    $$('.product-add-to-cart-form').forEach(function (form) {
      on(form, 'submit', function (e) {
        // Only intercept if not a dynamic checkout
        if (e.submitter && e.submitter.getAttribute('name') === 'checkout') return;

        e.preventDefault();

        const btn      = form.querySelector('.btn--atc');
        const formData = new FormData(form);

        if (btn) {
          btn.disabled = true;
          btn.textContent = 'Adding...';
        }

        fetch(window.routes?.cart_add_url || '/cart/add.js', {
          method: 'POST',
          headers: {
            'X-Requested-With': 'XMLHttpRequest',
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: new URLSearchParams(formData)
        })
          .then(function (res) {
            if (!res.ok) return res.json().then(d => { throw d; });
            return res.json();
          })
          .then(function (item) {
            showToast('Added to your bag!');
            updateCartCount();

            if (btn) {
              btn.disabled = false;
              btn.textContent = 'Added to Bag ✓';
              setTimeout(() => {
                btn.textContent = window.variantStrings?.addToCart || 'Add to Cart';
              }, 2500);
            }
          })
          .catch(function (err) {
            const message = err?.description || err?.message || 'Something went wrong.';
            showToast(message);
            if (btn) {
              btn.disabled = false;
              btn.textContent = window.variantStrings?.addToCart || 'Add to Cart';
            }
          });
      });
    });
  }

  /* =========================================================
     CART COUNT UPDATER
  ========================================================= */

  function updateCartCount() {
    fetch('/cart.js')
      .then(function (res) { return res.json(); })
      .then(function (cart) {
        const counts = $$('.cart-count');
        counts.forEach(function (el) {
          el.textContent = cart.item_count;
          el.classList.toggle('is-empty', cart.item_count === 0);
        });
      })
      .catch(function (err) { console.warn('Cart count update failed:', err); });
  }

  /* =========================================================
     CART — REMOVE / UPDATE QUANTITY
  ========================================================= */

  function initCartPage() {
    const cartForm = $('[data-cart-form]');
    if (!cartForm) return;

    // Remove item
    on(cartForm, 'click', function (e) {
      const removeBtn = e.target.closest('[data-cart-remove]');
      if (!removeBtn) return;

      e.preventDefault();
      const line = removeBtn.getAttribute('data-cart-remove');
      updateCartItem(line, 0);
    });

    // Quantity buttons on cart page
    on(cartForm, 'click', function (e) {
      const btn = e.target.closest('[data-cart-qty-btn]');
      if (!btn) return;

      const line    = btn.getAttribute('data-line');
      const delta   = parseInt(btn.getAttribute('data-delta') || '0');
      const input   = cartForm.querySelector(`input[data-line="${line}"]`);
      if (!input) return;

      const newQty = Math.max(0, (parseInt(input.value) || 1) + delta);
      updateCartItem(line, newQty);
    });

    // Quantity input change
    on(cartForm, 'change', function (e) {
      const input = e.target.closest('input[data-line]');
      if (!input) return;

      const line = input.getAttribute('data-line');
      const qty  = Math.max(0, parseInt(input.value) || 0);
      updateCartItem(line, qty);
    });
  }

  function updateCartItem(line, quantity) {
    fetch(window.routes?.cart_change_url || '/cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ line: line, quantity: quantity })
    })
      .then(function (res) { return res.json(); })
      .then(function (cart) {
        updateCartCount();
        // Simple page reload to re-render cart totals
        window.location.reload();
      })
      .catch(function (err) {
        console.error('Cart update error:', err);
        showToast('Could not update cart. Please try again.');
      });
  }

  /* =========================================================
     WISHLIST (local storage)
  ========================================================= */

  function initWishlist() {
    const STORAGE_KEY = 'sunify_wishlist';

    function getWishlist() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
      } catch (e) {
        return [];
      }
    }

    function saveWishlist(list) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      } catch (e) {}
    }

    function toggleWishlist(productId) {
      let list = getWishlist();
      const idx = list.indexOf(productId);

      if (idx === -1) {
        list.push(productId);
        showToast('Added to your wishlist!');
      } else {
        list.splice(idx, 1);
        showToast('Removed from wishlist.');
      }

      saveWishlist(list);
      return idx === -1;
    }

    function syncWishlistButtons() {
      const list = getWishlist();
      $$('.product-card__wishlist').forEach(function (btn) {
        const id = btn.getAttribute('data-product');
        if (id) {
          btn.classList.toggle('is-active', list.includes(id));
        }
      });
    }

    // Initial sync
    syncWishlistButtons();

    on(document, 'click', function (e) {
      const btn = e.target.closest('.product-card__wishlist');
      if (!btn) return;

      e.preventDefault();
      const id  = btn.getAttribute('data-product');
      if (!id) return;

      const added = toggleWishlist(id);
      btn.classList.toggle('is-active', added);

      const svg = btn.querySelector('svg path');
      if (svg) {
        svg.style.fill = added ? 'currentColor' : 'none';
      }
    });
  }

  /* =========================================================
     IMAGE LAZY LOADING POLYFILL
  ========================================================= */

  function initLazyImages() {
    if ('loading' in HTMLImageElement.prototype) return;

    const images = $$('img[loading="lazy"]');
    if (!images.length) return;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) img.src = img.dataset.src;
            if (img.dataset.srcset) img.srcset = img.dataset.srcset;
            observer.unobserve(img);
          }
        });
      }, { rootMargin: '200px' });

      images.forEach(function (img) { observer.observe(img); });
    }
  }

  /* =========================================================
     SMOOTH SCROLL FOR ANCHOR LINKS
  ========================================================= */

  function initSmoothScroll() {
    on(document, 'click', function (e) {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;

      const href = link.getAttribute('href');
      if (href === '#') return;

      const target = document.getElementById(href.slice(1));
      if (!target) return;

      e.preventDefault();
      const headerHeight = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--header-height') || '72');

      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - headerHeight - 16,
        behavior: 'smooth'
      });
    });
  }

  /* =========================================================
     NEWSLETTER FORM
  ========================================================= */

  function initNewsletterForms() {
    $$('.newsletter-form, .footer-newsletter-form').forEach(function (form) {
      on(form, 'submit', function (e) {
        // Let Shopify handle submission natively — this just adds UX polish
        const btn = form.querySelector('[type="submit"]');
        if (btn) {
          btn.disabled = true;
          btn.textContent = 'Subscribing...';
        }

        // Re-enable after 4s in case of server error
        setTimeout(function () {
          if (btn) {
            btn.disabled = false;
            btn.textContent = 'Subscribe';
          }
        }, 4000);
      });
    });
  }

  /* =========================================================
     HERO — PARALLAX (subtle)
  ========================================================= */

  function initHeroParallax() {
    const hero = $('.hero-banner');
    const heroImage = hero && hero.querySelector('.hero-image');

    if (!hero || !heroImage) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    on(window, 'scroll', function () {
      const scrollY = window.scrollY;
      const heroHeight = hero.offsetHeight;

      if (scrollY < heroHeight) {
        heroImage.style.transform = 'scale(1.03) translateY(' + (scrollY * 0.25) + 'px)';
      }
    }, { passive: true });
  }

  /* =========================================================
     COLLECTION FILTER (basic)
  ========================================================= */

  function initCollectionFilter() {
    const sortSelect = $('.sort-select');
    if (!sortSelect) return;

    on(sortSelect, 'change', function () {
      const url = new URL(window.location.href);
      url.searchParams.set('sort_by', this.value);
      window.location.href = url.toString();
    });
  }

  /* =========================================================
     INIT ALL
  ========================================================= */

  function init() {
    initHeader();
    initMobileNav();
    initSearch();
    initScrollReveal();
    initProductGallery();
    initVariantPicker();
    initQuantitySelectors();
    initQuickAdd();
    initAddToCartForms();
    initCartPage();
    initWishlist();
    initLazyImages();
    initSmoothScroll();
    initNewsletterForms();
    initHeroParallax();
    initCollectionFilter();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
