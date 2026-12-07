/* ==========================================================================
   Interactive Script
   Project: Hojo Metal Works Corporate Site (株式会社豊穣金属製作所)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // --- Header Scroll Effect ---
  const header = document.getElementById('header');
  const handleHeaderScroll = () => {
    if (!header) return;
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  // --- Mobile Menu Toggle ---
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileOverlay = document.getElementById('mobile-overlay');
  const bar1 = document.getElementById('bar1');
  const bar2 = document.getElementById('bar2');
  const bar3 = document.getElementById('bar3');

  const toggleMobileMenu = (open) => {
    if (!mobileNav || !mobileOverlay) return;

    if (menuToggle) {
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    if (open) {
      mobileNav.classList.remove('translate-x-full');
      mobileOverlay.classList.remove('hidden', 'inactive');
      mobileOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';

      if (bar1 && bar2 && bar3) {
        bar1.classList.add('rotate-45', 'translate-y-2');
        bar2.classList.add('opacity-0');
        bar3.classList.add('-rotate-45', '-translate-y-2');
      }
    } else {
      mobileNav.classList.add('translate-x-full');
      mobileOverlay.classList.remove('active');
      mobileOverlay.classList.add('inactive');
      document.body.style.overflow = '';
      setTimeout(() => {
        if (mobileNav.classList.contains('translate-x-full')) {
          mobileOverlay.classList.add('hidden');
        }
      }, 300);

      if (bar1 && bar2 && bar3) {
        bar1.classList.remove('rotate-45', 'translate-y-2');
        bar2.classList.remove('opacity-0');
        bar3.classList.remove('-rotate-45', '-translate-y-2');
      }
    }
  };

  if (menuToggle) {
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = !mobileNav.classList.contains('translate-x-full');
      toggleMobileMenu(!isOpen);
    });
  }

  if (mobileOverlay) {
    mobileOverlay.addEventListener('click', () => toggleMobileMenu(false));
  }

  const allMobileNavLinks = document.querySelectorAll('#mobile-nav a');
  allMobileNavLinks.forEach((link) => {
    link.addEventListener('click', () => {
      toggleMobileMenu(false);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNav && !mobileNav.classList.contains('translate-x-full')) {
      toggleMobileMenu(false);
    }
  });

  // --- Active Nav Link on Scroll (Intersection Observer) ---
  const sections = document.querySelectorAll('section[id]');
  const desktopLinks = document.querySelectorAll('nav .nav-link');
  const mobileLinks = document.querySelectorAll('#mobile-nav .nav-link');

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            const updateLinks = (links) => {
              links.forEach((link) => {
                link.classList.toggle('active', link.getAttribute('data-sec') === id);
              });
            };
            updateLinks(desktopLinks);
            updateLinks(mobileLinks);
          }
        });
      },
      {
        root: null,
        rootMargin: '-25% 0px -55% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  // --- Portfolio Filter ---
  const filterButtons = document.querySelectorAll('.filter-btn');
  const portfolioCards = document.querySelectorAll('.portfolio-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      const filterValue = btn.getAttribute('data-filter');

      portfolioCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.style.display = 'flex';
          card.style.opacity = '0';
          card.style.transform = 'translateY(8px)';
          requestAnimationFrame(() => {
            card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          });
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // --- Interactive Price & Lead Time Calculator ---
  const calcMaterial = document.getElementById('calc-material');
  const calcPrecision = document.getElementById('calc-precision');
  const calcDelivery = document.getElementById('calc-delivery');
  const qtyButtons = document.querySelectorAll('.qty-btn');
  const resultPrice = document.getElementById('calc-result-price');
  const resultDelivery = document.getElementById('calc-result-delivery');

  let activeQtyFactor = 1.0;
  let activeQtyType = '1'; // '1', '10', '100'

  const calculateSpecs = () => {
    if (!calcMaterial || !calcPrecision || !calcDelivery || !resultPrice || !resultDelivery) return;

    const basePrice = 15000;
    const matFactor = parseFloat(calcMaterial.options[calcMaterial.selectedIndex].getAttribute('data-factor'));
    const precFactor = parseFloat(calcPrecision.options[calcPrecision.selectedIndex].getAttribute('data-factor'));
    const delFactor = parseFloat(calcDelivery.options[calcDelivery.selectedIndex].getAttribute('data-factor'));

    const unitPrice = basePrice * matFactor * precFactor * delFactor * activeQtyFactor;

    let priceHTML = '';
    if (activeQtyType === '1') {
      priceHTML = `¥${Math.round(unitPrice).toLocaleString()}〜`;
    } else if (activeQtyType === '10') {
      const minTot = unitPrice * 10;
      priceHTML = `¥${Math.round(unitPrice).toLocaleString()}〜 <span class="text-base font-normal text-secondaryText">/個</span><span class="text-xs text-mutedText font-sans font-normal block mt-1.5">参考総額（10個）: ¥${Math.round(minTot).toLocaleString()}〜</span>`;
    } else {
      const discountedUnit = unitPrice * 0.9;
      const minTot = discountedUnit * 50;
      priceHTML = `¥${Math.round(discountedUnit).toLocaleString()}〜 <span class="text-base font-normal text-secondaryText">/個</span><span class="text-xs text-mutedText font-sans font-normal block mt-1.5">参考総額（50個）: ¥${Math.round(minTot).toLocaleString()}〜</span>`;
    }

    resultPrice.innerHTML = priceHTML;

    const delVal = calcDelivery.value;
    if (delVal === 'normal') {
      resultDelivery.textContent = '約7〜10営業日';
    } else if (delVal === 'express') {
      resultDelivery.textContent = '約3〜4営業日（特急対応）';
    } else {
      resultDelivery.textContent = '約12〜15営業日（ゆったり割）';
    }
  };

  qtyButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      qtyButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      activeQtyFactor = parseFloat(btn.getAttribute('data-factor'));
      activeQtyType = btn.getAttribute('data-qty');
      calculateSpecs();
    });
  });

  if (calcMaterial && calcPrecision && calcDelivery) {
    calcMaterial.addEventListener('change', calculateSpecs);
    calcPrecision.addEventListener('change', calculateSpecs);
    calcDelivery.addEventListener('change', calculateSpecs);
    calculateSpecs();
  }

  // --- CAD File Upload Drag & Drop UI ---
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('file-input');
  const fileList = document.getElementById('file-list');
  let selectedFiles = [];

  const escapeHtml = (str) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const updateFileList = () => {
    if (!fileList) return;
    fileList.innerHTML = '';

    selectedFiles.forEach((file, index) => {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
      const fileItem = document.createElement('div');
      fileItem.className =
        'flex items-center justify-between px-3.5 py-2.5 bg-steel border border-borderMetal rounded-md text-xs';
      fileItem.innerHTML = `
        <div class="flex items-center gap-2.5 overflow-hidden mr-2">
          <i data-lucide="file-text" class="w-4 h-4 text-steelBlue flex-shrink-0"></i>
          <span class="font-medium text-white truncate">${escapeHtml(file.name)}</span>
          <span class="text-mutedText font-mono text-[11px] flex-shrink-0">(${sizeMB} MB)</span>
        </div>
        <button type="button" class="text-mutedText hover:text-vermilion font-medium ml-2 transition-colors remove-file-btn flex-shrink-0" data-index="${index}">
          削除
        </button>
      `;
      fileList.appendChild(fileItem);
    });

    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }

    const removeButtons = fileList.querySelectorAll('.remove-file-btn');
    removeButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const index = parseInt(e.currentTarget.getAttribute('data-index'), 10);
        selectedFiles.splice(index, 1);
        updateFileList();
      });
    });
  };

  const handleFiles = (files) => {
    for (let i = 0; i < files.length; i++) {
      if (files[i].size > 50 * 1024 * 1024) {
        alert(`ファイル「${files[i].name}」は50MBを超えているため添付できません。`);
        continue;
      }
      selectedFiles.push(files[i]);
    }
    updateFileList();
  };

  if (dropzone && fileInput) {
    dropzone.addEventListener('click', () => fileInput.click());

    dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });

    ['dragleave', 'drop'].forEach((eventName) => {
      dropzone.addEventListener(eventName, () => dropzone.classList.remove('dragover'));
    });

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      if (e.dataTransfer && e.dataTransfer.files.length > 0) {
        handleFiles(e.dataTransfer.files);
      }
    });

    fileInput.addEventListener('change', () => {
      if (fileInput.files && fileInput.files.length > 0) {
        handleFiles(fileInput.files);
      }
    });
  }

  // --- FAQ Accordion ---
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const parent = trigger.parentElement;
      const content = trigger.nextElementSibling;
      const isOpen = parent.classList.contains('active');

      document.querySelectorAll('.faq-item').forEach((item) => {
        item.classList.remove('active');
        const itemTrigger = item.querySelector('.faq-trigger');
        const itemContent = item.querySelector('.faq-content');
        if (itemTrigger) itemTrigger.setAttribute('aria-expanded', 'false');
        if (itemContent) itemContent.classList.add('hidden');
      });

      if (!isOpen) {
        parent.classList.add('active');
        trigger.setAttribute('aria-expanded', 'true');
        if (content) content.classList.remove('hidden');
      }
    });
  });

  // --- RFQ Form Submission (Mock) ---
  const quoteForm = document.getElementById('quote-form');
  const quoteSubmitBtn = document.getElementById('quote-submit-btn');

  if (quoteForm && quoteSubmitBtn) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const message = document.getElementById('message-body').value.trim();

      if (!name || !email || !message) {
        alert('必須項目をすべてご入力ください。');
        return;
      }

      quoteSubmitBtn.disabled = true;
      quoteSubmitBtn.innerHTML = `
        <svg class="animate-spin h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span>図面データを送信しています...</span>
      `;

      setTimeout(() => {
        quoteForm.parentElement.innerHTML = `
          <div class="text-center py-12 px-4 flex flex-col items-center justify-center">
            <div class="w-14 h-14 bg-steelBlue/10 border border-steelBlue/30 rounded-full flex items-center justify-center text-steelBlue mb-6">
              <i data-lucide="shield-check" class="w-7 h-7"></i>
            </div>
            <h3 class="text-xl md:text-2xl font-bold text-white mb-4">お見積り・技術相談を受け付けました</h3>
            <p class="text-sm text-secondaryText max-w-xl mx-auto leading-relaxed mb-8">
              お問い合わせいただきありがとうございます。お送りいただいた図面データおよびご相談内容は、暗号化のうえ当社設計室の専用PCにて安全に受信いたしました。<br><br>
              代表の豊穣（一級機械加工技能士）が直接図面を確認し、通常<strong class="text-white font-semibold">24時間以内（原則翌営業日中）</strong>にメールまたはお電話にて、加工可否・お見積り・概算納期をご回答いたします。
            </p>
            <button type="button" onclick="window.location.reload();" class="bg-steel border border-borderMetal hover:border-borderStrong hover:bg-elevated text-white font-semibold px-6 py-3 rounded-md text-xs flex items-center gap-2 transition-colors">
              <i data-lucide="file-up" class="w-4 h-4"></i>
              <span>別の図面を相談する</span>
            </button>
          </div>
        `;
        if (typeof lucide !== 'undefined') {
          lucide.createIcons();
        }
      }, 1200);
    });
  }

  // Guarantee Lucide icons are rendered after full window load
  window.addEventListener('load', () => {
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  });
});
