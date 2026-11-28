// ==========================================================================
// KARMA BYTES PHOTOGRAPHY - MASTER APPLICATION CONFIGURATION CORE ENGINE
// Fully ADA/WCAG 2.2 Compliant | Built for Vanilla Ecosystem Workspaces
// ==========================================================================

// --- Subject Albums & Palette Mapping Configuration Models ---
const SUBJECT_ALBUMS = [
  { id: "birds", title: "Birds", color: "bg-dark-green" },
  { id: "bees", title: "Bees", color: "bg-burgundy" },
  { id: "flowers", title: "Flowers", color: "bg-orange-rust" },
  { id: "trees", title: "Trees", color: "bg-dark-purple" },
  { id: "deer", title: "Deer", color: "bg-bark-brown" },
  { id: "crawlers", title: "Creepy Crawlers", color: "bg-indigo" },
  { id: "fungi", title: "Fungi", color: "bg-dark-green" },
  { id: "funny", title: "Funny", color: "bg-burgundy" },
  { id: "random", title: "Random", color: "bg-orange-rust" },
  { id: "landscapes", title: "Landscapes", color: "bg-dark-purple" },
  { id: "skyscapes", title: "Skyscapes", color: "bg-bark-brown" },
  { id: "food", title: "Food", color: "bg-indigo" },
  { id: "action", title: "Action", color: "bg-dark-green" }
];

// --- Simulated Dynamic Photos Database with Variable Aspect Aspect Ratios ---
// Ensures pictures fit into their frames naturally without crushing biographical properties
const MOCK_PHOTOS_DB = {};
SUBJECT_ALBUMS.forEach(alb => {
  MOCK_PHOTOS_DB[alb.id] = [];
  for(let i = 1; i <= 16; i++) {
    // Alternate random photo sizes to test tall (portrait), wide (landscape), and square layout frames
    let aspectWidth = 600;
    let aspectHeight = 450;
    if (i % 3 === 0) { aspectWidth = 450; aspectHeight = 600; } // Tall
    else if (i % 3 === 1) { aspectWidth = 500; aspectHeight = 500; } // Square

    MOCK_PHOTOS_DB[alb.id].push({
      id: `${alb.id}_ph_${i}`,
      url: `https://picsum.photos{aspectWidth}/${aspectHeight}?random=${alb.id}_${i}`,
      caption: `${alb.title} Capture Slide Specimen #${i}`,
      width: aspectWidth,
      height: aspectHeight
    });
  }
});

// --- State Management Architecture Engine ---
let globalCart = JSON.parse(localStorage.getItem('photo_gallery_cart')) || [];
let globalFavs = JSON.parse(localStorage.getItem('photo_gallery_favs')) || [];
let lockedAlbums = JSON.parse(localStorage.getItem('photo_gallery_locks')) || [];
let userLoggedIn = false; 
let pageFlipInstance = null;
let currentActiveAlbum = null;
let currentGridDensity = 4;
let lastFocusedElementBeforeModal = null;

// --- Dom Elements Declarations ---
const mainShelf = document.getElementById('mainShelf');
const basketCounter = document.getElementById('basketCounter');
const wickerBasket = document.getElementById('wickerBasket');
const surpriseLever = document.getElementById('surpriseLever');
const cabinView = document.getElementById('cabinView');
const bookCanvasLayer = document.getElementById('bookCanvasLayer');
const flipbookViewport = document.getElementById('flipbook-viewport');
const toastEngineRoot = document.getElementById('toastEngineRoot');

// --- Initialize UI State Framework with Semantic A11y Attributes ---
function initLibraryLayout() {
  if (!mainShelf) return;
  mainShelf.innerHTML = '';
  
  SUBJECT_ALBUMS.forEach(album => {
    const isLocked = lockedAlbums.includes(album.id);
    const spine = document.createElement('div');
    spine.className = `book-spine ${album.color} ${isLocked ? 'locked' : ''}`;
    spine.dataset.id = album.id;
    spine.setAttribute('tabindex', '0');
    spine.setAttribute('role', 'button');
    spine.setAttribute('aria-label', `Browse ${album.title} photo album. ${isLocked ? 'Currently locked.' : ''}`);
    
    spine.innerHTML = `
      <div class="spine-title" aria-hidden="true">${album.title}</div>
      <div class="lock-icon" data-id="${album.id}" tabindex="0" role="button" 
           aria-pressed="${isLocked}" aria-label="Toggle lock for ${album.title} album. Status: ${isLocked ? 'Locked' : 'Unlocked'}">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="${isLocked ? 
            'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm1-9h-2V6c0-.55.45-1 1-1s1 .45 1 1v2z' : 
            'M12 17c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm6-9h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6-3c1.66 0 3 1.34 3 3v2h-6V6c0-1.66 1.34-3 3-3z'}" />
        </svg>
      </div>
    `;
    
    // Mouse Interaction Router
    spine.addEventListener('click', (e) => {
      if (e.target.closest('.lock-icon')) return;
      if (lockedAlbums.includes(album.id)) return;
      openAlbumCanvas(album.id);
    });

    // Keyboard Entry Navigation Router
    spine.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        if (e.target.closest('.lock-icon')) return;
        e.preventDefault();
        if (lockedAlbums.includes(album.id)) return;
        openAlbumCanvas(album.id);
      }
    });

    mainShelf.appendChild(spine);
  });
  
  // Apply static access roles onto environment artifacts
  if (wickerBasket) {
    wickerBasket.setAttribute('role', 'button');
    wickerBasket.setAttribute('tabindex', '0');
  }
  if (surpriseLever) {
    surpriseLever.setAttribute('role', 'button');
    surpriseLever.setAttribute('tabindex', '0');
    surpriseLever.setAttribute('aria-label', "Surprise Me lever. Pull to shuffle and open a randomized album array.");
  }
  
  updateBasketInterfaceGraphics();
}

function updateBasketInterfaceGraphics() {
  if (basketCounter) basketCounter.innerText = `Gift Shop (${globalCart.length})`;
  if (wickerBasket) {
    wickerBasket.setAttribute('aria-label', `Gift Shop Wicker Basket. Currently holding ${globalCart.length} photo selections Click to go to external checkout counter.`);
  }
}

// --- Dynamic Non-Overlapping Toast Controller System ---
const ToastManager = {
  show: function(targetElement, message) {
    if (!toastEngineRoot || !targetElement) return;
    const rect = targetElement.getBoundingClientRect();
    const toast = document.createElement('div');
    toast.className = 'toast-popup-node';
    toast.innerText = message;
    
    // Polite broadcast allows announcement registers without hijacking physical focus strings
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    
    toastEngineRoot.appendChild(toast);
    
    toast.style.left = `${rect.left + window.scrollX + (rect.width / 2) - (toast.offsetWidth / 2)}px`;
    toast.style.top = `${rect.top + window.scrollY - toast.offsetHeight - 8}px`;
    
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000); 
  }
};

// --- Lock Allocation Handler Controls ---
function handleLockToggling(lockBtn) {
  const albumId = lockBtn.dataset.id;
  const targetAlbum = SUBJECT_ALBUMS.find(a => a.id === albumId);
  
  if (lockedAlbums.includes(albumId)) {
    lockedAlbums = lockedAlbums.filter(id => id !== albumId);
  } else {
    lockedAlbums.push(albumId);
  }
  
  localStorage.setItem('photo_gallery_locks', JSON.stringify(lockedAlbums));
  initLibraryLayout();
  
  const updatedSpine = document.querySelector(`.book-spine[data-id="${albumId}"]`);
  const updatedLock = updatedSpine ? updatedSpine.querySelector('.lock-icon') : null;
  if (updatedLock) updatedLock.focus();
  
  ToastManager.show(updatedLock || lockBtn, lockedAlbums.includes(albumId) ? `${targetAlbum.title} Locked` : `${targetAlbum.title} Unlocked`);
}

document.addEventListener('click', function(e) {
  const lockBtn = e.target.closest('.lock-icon');
  if (lockBtn) {
    e.stopPropagation();
    handleLockToggling(lockBtn);
  }
});

document.addEventListener('keydown', function(e) {
  const lockBtn = e.target.closest('.lock-icon');
  if (lockBtn && (e.key === ' ' || e.key === 'Enter')) {
    e.preventDefault();
    e.stopPropagation();
    handleLockToggling(lockBtn);
  }
});

// --- Modal Transitions & Remote Control Layer Engines ---
function openAlbumCanvas(albumId, isRandomizedMix = false) {
  lastFocusedElementBeforeModal = document.activeElement;
  currentActiveAlbum = albumId;
  const targetConfig = SUBJECT_ALBUMS.find(a => a.id === albumId) || { color: "bg-bark-brown", title: "Surprise Mix" };
  
  if (bookCanvasLayer) {
    bookCanvasLayer.classList.add('active');
    bookCanvasLayer.setAttribute('aria-hidden', 'false');
  }
  if (cabinView) cabinView.setAttribute('aria-hidden', 'true'); 
  
  buildFlipbookPagesDOM(targetConfig, isRandomizedMix);
  initializeStPageFlipEngine(targetConfig);
  
  setTimeout(() => {
    const closeBtn = document.getElementById('btnCloseBook');
    if (closeBtn) closeBtn.focus();
  }, 100);
}

function closeAlbumCanvas() {
  if(pageFlipInstance) {
    pageFlipInstance.destroy();
    pageFlipInstance = null;
  }
  if (bookCanvasLayer) {
    bookCanvasLayer.classList.remove('active');
    bookCanvasLayer.setAttribute('aria-hidden', 'true');
  }
  if (cabinView) cabinView.setAttribute('aria-hidden', 'false');
  currentActiveAlbum = null;
  
  if (lastFocusedElementBeforeModal) {
    lastFocusedElementBeforeModal.focus();
  }
}

// --- Dynamic Photo Grid Factory Engine with Individual Frame Preservations ---
function buildFlipbookPagesDOM(albumConfig, isRandomizedMix) {
  if (!flipbookViewport) return;
  flipbookViewport.innerHTML = `<div class="flipbook" id="nativeFlipbookNode"></div>`;
  const fNode = document.getElementById('nativeFlipbookNode');
  
  let photoSourcePool = [];
  if (isRandomizedMix) {
    SUBJECT_ALBUMS.forEach(alb => {
      if (!lockedAlbums.includes(alb.id)) {
        photoSourcePool = photoSourcePool.concat(MOCK_PHOTOS_DB[alb.id]);
      }
    });
    photoSourcePool.sort(() => Math.random() - 0.5);
  } else {
    photoSourcePool = [...MOCK_PHOTOS_DB[albumConfig.id]];
  }

  // Cover Page
  const coverLeft = document.createElement('div');
  coverLeft.className = `page-surface ${albumConfig.color}`;
  coverLeft.innerHTML = `<h1 style="color:white; text-align:center; margin-top:40%; text-transform:uppercase; font-size:24px; letter-spacing:2px;">${isRandomizedMix ? 'Surprise Portfolio' : albumConfig.title}</h1>`;
  fNode.appendChild(coverLeft);

  // Table of Contents (Index Inventory Page)
  const tocPage = document.createElement('div');
  tocPage.className = `page-surface ${albumConfig.color}`;
  
  let thumbsHtml = '';
  photoSourcePool.forEach((ph, index) => {
    thumbsHtml += `<img class="toc-thumb" src="${ph.url}" data-target-idx="${index}" commissions-id="${ph.id}" tabindex="0" role="button" aria-label="Jump directly to photo specimen ${index + 1}" alt="${ph.caption}">`;
  });

  tocPage.innerHTML = `
    <button class="btn-just-let-me" id="btnJustLetMe" aria-label="Skip index overview tables and open gallery sheets">just let me</button>
    <h2 style="color:white; margin-bottom:10px; font-size:18px; text-transform:uppercase; letter-spacing:1px;">Index Inventory</h2>
    <div class="toc-grid">${thumbsHtml}</div>
  `;
  fNode.appendChild(tocPage);

  // Build Grid Pages based on Layout Density Constants
  const density = currentGridDensity;
  const photosPerPage = density;
  const totalPagesNeeded = Math.ceil(photoSourcePool.length / photosPerPage);

  for (let p = 0; p < totalPagesNeeded; p++) {
    const galleryPage = document.createElement('div');
    galleryPage.className = `page-surface ${albumConfig.color}`;
    
    let gridHtml = `<div class="gallery-grid-canvas density-${density}">`;
    const sliceStart = p * photosPerPage;
    const sliceEnd = sliceStart + photosPerPage;
    const pagePhotos = photoSourcePool.slice(sliceStart, sliceEnd);

    pagePhotos.forEach(photo => {
      const isFaved = globalFavs.includes(photo.id);
      
      // Individual structural calculation preserves proportions without brute object-fit crushing loops
      const padRatio = (photo.height / photo.width) * 100;

      gridHtml += `
        <div class="photo-container-box" style="max-width: 100%; width: 100%;">
          <div class="photo-wrapper" style="position: relative; width: 100%; padding-bottom: ${padRatio}%; height: 0; overflow: hidden;">
            <img class="photo-item" src="${photo.url}" alt="${photo.caption}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: contain;">
            
            <div class="photo-corner-bl"></div>
            <div class="photo-corner-br"></div>
            <div class="photo-actions-tray">
              <div class="action-bubble-btn btn-heart-hook" data-id="${photo.id}" tabindex="0" role="button" aria-pressed="${isFaved}" aria-label="Save ${photo.caption} to favorites manifest">
                <svg viewBox="0 0 24 24" aria-hidden="true" style="fill: ${isFaved ? '#ff4b4b' : 'rgba(255,255,255,0.8)'}">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              </div>
              <div class="action-bubble-btn btn-plus-hook" data-id="${photo.id}" tabindex="0" role="button" aria-label="Add ${photo.caption} print to shop cart">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
              </div>
            </div>
          </div>
        </div>
      `;
    });
    gridHtml += `</div>`;
    galleryPage.innerHTML = gridHtml;
    fNode.appendChild(galleryPage);
  }
}

// --- Initialize StPageFlip Engine with Edge-Click Targets ---
function initializeStPageFlipEngine(albumConfig) {
  const nativeNode = document.getElementById('nativeFlipbookNode');
  if (!nativeNode) return;
  
  const isPortrait = window.matchMedia("(max-width: 768px) or (orientation: portrait)").matches;
  
  pageFlipInstance = new St.PageFlip(nativeNode, {
    width: 550, 
    height: 700, 
    size: "stretch",
    minWidth: 310, 
    maxWidth: 600, 
    minHeight: 420, 
    maxHeight: 800,
    drawShadow: true, 
    usePortrait: isPortrait, 
    flippingTime: 600,
    clickEventForward: false
  });

  pageFlipInstance.loadFromHTML(document.querySelectorAll('.page-surface'));

  // Remote Control Hook: Just Let Me Button
  const letMeBtn = document.getElementById('btnJustLetMe');
  if (letMeBtn) {
    letMeBtn.addEventListener('click', () => pageFlipInstance.flip(2));
  }

  // Shared Index Navigation Router Mapping
  function navigateToPageFromIndex(thumbElement) {
    const targetPhotoIdx = parseInt(thumbElement.dataset.targetIdx);
    const targetPageNum = 2 + Math.floor(targetPhotoIdx / currentGridDensity);
    pageFlipInstance.flip(targetPageNum);
  }

  const tocGrid = document.querySelector('.toc-grid');
  if (tocGrid) {
    tocGrid.addEventListener('click', (e) => {
      const thumb = e.target.closest('.toc-thumb');
      if (thumb) navigateToPageFromIndex(thumb);
    });
    tocGrid.addEventListener('keydown', (e) => {
      const thumb = e.target.closest('.toc-thumb');
      if (thumb && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        navigateToPageFromIndex(thumb);
      }
    });
  }

  // --- Click-on-Page Edge Advancement Routing Channel ---
  nativeNode.addEventListener('click', function(e) {
    if (e.target.closest('.photo-actions-tray') || e.target.closest('button')) return;
    
    const rect = nativeNode.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const midPoint = rect.width / 2;

    if (clickX > midPoint) {
      pageFlipInstance.flipNext();
    } else {
      pageFlipInstance.flipPrev();
    }
  });
}

// --- Photo Operations Actions Framework Router Channels ---
function processHeartClick(heartBtn) {
  const photoId = heartBtn.dataset.id;
  if (!userLoggedIn) {
    ToastManager.show(heartBtn, "Sign in or sign up to save your favorites list.");
    userLoggedIn = true; 
  } else {
    if (!globalFavs.includes(photoId)) {
      globalFavs.push(photoId);
      localStorage.setItem('photo_gallery_favs', JSON.stringify(globalFavs));
    }
    heartBtn.classList.add('beating-heart');
    heartBtn.querySelector('svg').style.fill = '#ff4b4b';
    heartBtn.setAttribute('aria-pressed', 'true');
    ToastManager.show(heartBtn, "Saved to favorites!");
    setTimeout(() => heartBtn.classList.remove('beating-heart'), 450);
  }
}

// Add Item payload parsing to print shop carts
function processPlusClick(plusBtn) {
  const photoId = plusBtn.dataset.id;
  if (!globalCart.includes(photoId)) {
    globalCart.push(photoId);
    localStorage.setItem('photo_gallery_cart', JSON.stringify(globalCart));
    updateBasketInterfaceGraphics();
  }
  ToastManager.show(plusBtn, "added to cart, go to cart to choose product");
}

document.addEventListener('click', function(e) {
  const heartBtn = e.target.closest('.btn-heart-hook');
  if (heartBtn) processHeartClick(heartBtn);

  const plusBtn = e.target.closest('.btn-plus-hook');
  if (plusBtn) processPlusClick(plusBtn);
});

document.addEventListener('keydown', function(e) {
  const heartBtn = e.target.closest('.btn-heart-hook');
  if (heartBtn && (e.key === ' ' || e.key === 'Enter')) {
    e.preventDefault();
    processHeartClick(heartBtn);
  }

  const plusBtn = e.target.closest('.btn-plus-hook');
  if (plusBtn && (e.key === ' ' || e.key === 'Enter')) {
    e.preventDefault();
    processPlusClick(plusBtn);
  }
});

// --- Lever Operation Execution Routing Channel Hooks ---
function triggerLeverShuffleSequence() {
  if (!surpriseLever) return;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  surpriseLever.classList.add('pulled');
  surpriseLever.setAttribute('aria-expanded', 'true');

  const allSpines = document.querySelectorAll('.book-spine');
  
  if (prefersReducedMotion) {
    executeSurpriseRandomizerDistribution();
  } else {
    if (mainShelf) mainShelf.classList.add('shelf-shaking');
    let intervalTicks = 0;
    
    const colorCycleTimer = setInterval(() => {
      allSpines.forEach(spine => {
        const randomColorClass = SUBJECT_ALBUMS[Math.floor(Math.random() * SUBJECT_ALBUMS.length)].color;
        spine.className = `book-spine ${randomColorClass}`;
      });
      intervalTicks++;
      
      if (intervalTicks >= 15) {
        clearInterval(colorCycleTimer);
        allSpines.forEach(spine => spine.className = 'book-spine book-wood-mode');
        if (mainShelf) mainShelf.classList.remove('shelf-shaking');
        
        setTimeout(() => {
          executeSurpriseRandomizerDistribution();
        }, 800);
      }
    }, 150);
  }
}

if (surpriseLever) {
  surpriseLever.addEventListener('click', triggerLeverShuffleSequence);
  surpriseLever.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      triggerLeverShuffleSequence();
    }
  });
}

function executeSurpriseRandomizerDistribution() {
  if (surpriseLever) {
    surpriseLever.classList.remove('pulled');
    surpriseLever.setAttribute('aria-expanded', 'false');
  }
  initLibraryLayout(); 
  openAlbumCanvas("surprise_mix", true);
}

// --- Wicker Basket Shop Router Execution Core Hooks ---
function navigateToExternalPrintShop() {
  const payload = { cart: globalCart, favorites: globalFavs };
  const encodedPayload = encodeURIComponent(JSON.stringify(payload));
  window.location.href = `https://karmabytes.gallery{encodedPayload}`;
}

if (wickerBasket) {
  wickerBasket.addEventListener('click', navigateToExternalPrintShop);
  wickerBasket.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      navigateToExternalPrintShop();
    }
  });
}

// --- Master Remote Control Navigation Panel Events Bar ---
const btnCloseBook = document.getElementById('btnCloseBook');
const btnReturnTOC = document.getElementById('btnReturnTOC');
const btnPrevPage = document.getElementById('btnPrevPage');
const btnNextPage = document.getElementById('btnNextPage');

if (btnCloseBook) btnCloseBook.addEventListener('click', closeAlbumCanvas);
if (btnReturnTOC) {
  btnReturnTOC.addEventListener('click', () => {
    if(pageFlipInstance) pageFlipInstance.flip(1);
  });
}
if (btnPrevPage) {
  btnPrevPage.addEventListener('click', () => {
    if(pageFlipInstance) pageFlipInstance.flipPrev();
  });
}
if (btnNextPage) {
  btnNextPage.addEventListener('click', () => {
    if(pageFlipInstance) pageFlipInstance.flipNext();
  });
}

// Density Layer Adjustments
const btnDensityToggle = document.getElementById('btnDensityToggle');
const densitySelectorBox = document.getElementById('densitySelectorBox');
const densityDisplay = document.getElementById('densityDisplay');

function toggleDensitySelectorPanel() {
  if (!densitySelectorBox || !btnDensityToggle) return;
  const isOpen = densitySelectorBox.classList.contains('open');
  if (isOpen) {
    densitySelectorBox.classList.remove('open');
    btnDensityToggle.setAttribute('aria-expanded', 'false');
  } else {
    densitySelectorBox.classList.add('open');
    btnDensityToggle.setAttribute('aria-expanded', 'true');
  }
}

if (btnDensityToggle) {
  btnDensityToggle.addEventListener('click', (e) => {
    const opt = e.target.closest('.density-opt');
    if (opt && densityDisplay && densitySelectorBox) {
      currentGridDensity = parseInt(opt.dataset.val);
      densityDisplay.innerText = currentGridDensity;
      densitySelectorBox.classList.remove('open');
      btnDensityToggle.setAttribute('aria-expanded', 'false');
      btnDensityToggle.setAttribute('aria-label', `Change Photo Grid Density Count. Current settings: ${currentGridDensity} photos per page frame.`);
      if (currentActiveAlbum) {
        openAlbumCanvas(currentActiveAlbum, currentActiveAlbum === 'surprise_mix');
      }
    } else {
      toggleDensitySelectorPanel();
    }
  });

  btnDensityToggle.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      if (!e.target.closest('.density-opt')) {
        e.preventDefault();
        toggleDensitySelectorPanel();
      }
    }
  });
}

// --- Confinement Keyboard Focus Trap Guard Loops ---
document.addEventListener('keydown', function(e) {
  if (!currentActiveAlbum || !bookCanvasLayer) return;

  if (e.key === 'Escape') {
    closeAlbumCanvas();
    return;
  }

  if (e.key === 'Tab') {
    const focusableContent = bookCanvasLayer.querySelectorAll('button, [tabindex="0"]');
    if (focusableContent.length === 0) return;
    
    const firstFocusable = focusableContent[0];
    const lastFocusable = focusableContent[focusableContent.length - 1];

    if (e.shiftKey) { 
      if (document.activeElement === firstFocusable) {
        lastFocusable.focus();
        e.preventDefault();
      }
    } else { 
      if (document.activeElement === lastFocusable) {
        firstFocusable.focus();
        e.preventDefault();
      }
    }
  }
});

// --- Cartoon Hand Cursor Dynamic Motion Tracking Engine ---
function initCartoonHandCursor() {
  const handContainer = document.createElement('div');
  handContainer.id = 'cartoonHandFollower';
  
  handContainer.innerHTML = `
    <svg viewBox="0 0 24 24" width="100%" height="100%" style="fill: #f5f5dc; filter: drop-shadow(2px 3px 4px rgba(0,0,0,0.45));">
      <path d="M11.5 2c-.83 0-1.5.67-1.5 1.5v7.17l-1.38-.92c-.62-.41-1.44-.32-1.96.21-.52.52-.57 1.35-.13 1.93l3.52 4.69c.61.81 1.58 1.29 2.61 1.29h4.34c1.61 0 2.94-1.27 3-2.87l.21-4.24c.04-.76-.55-1.4-1.31-1.44-.04 0-.08 0-.12 0h-2.18V4.5c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v4h-1V3.5c0-.83-.67-1.5-1.5-1.5zm-5 13.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm-3 3c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5z"/>
    </svg>
  `;
  document.body.appendChild(handContainer);

  let trackingTimer;

  window.addEventListener('mousemove', (e) => {
    handContainer.style.left = `${e.clientX}px`;
    handContainer.style.top = `${e.clientY}px`;
    handContainer.classList.add('visible');
    clearTimeout(trackingTimer);

    trackingTimer = setTimeout(() => {
      handContainer.classList.remove('visible');
    }, 1000); 
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCartoonHandCursor);
} else {
  initCartoonHandCursor();
}

window.addEventListener('DOMContentLoaded', initLibraryLayout);
