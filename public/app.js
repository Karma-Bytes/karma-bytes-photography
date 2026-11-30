// ==========================================================================
// KARMA BYTES PHOTOGRAPHY - MASTER APPLICATION CONFIGURATION CORE ENGINE
// Fully ADA/WCAG 2.2 Compliant | Built for Vanilla Ecosystem Workspaces
// ==========================================================================

// --- Subject Albums & Palette Mapping Configuration Models ---
const SUBJECT_ALBUMS = [
  { id: "birds", title: "Birds", color: "bg-dark-green", subtitle: "Feathers, perches, and the space between songs", note: "The ones who stayed long enough to be seen." },
  { id: "bees", title: "Bees", color: "bg-burgundy", subtitle: "Close work among the blossoms", note: "A look at the busy part of the garden." },
  { id: "flowers", title: "Flowers", color: "bg-orange-rust", subtitle: "Color from the garden and the roadside", note: "Blooms worth stopping for." },
  { id: "trees", title: "Trees", color: "bg-dark-purple", subtitle: "Trunks, canopy, and standing still", note: "From the bark underfoot to the branches overhead." },
  { id: "deer", title: "Deer", color: "bg-bark-brown", subtitle: "Quiet meetings in the field", note: "Encounters that lasted a breath." },
  { id: "creepy_crawlers", title: "Creepy Crawlers", color: "bg-indigo", subtitle: "Small lives, seen up close", note: "The neighbors most people walk past." },
  { id: "fungi", title: "Fungi", color: "bg-dark-green", subtitle: "What comes up after the rain", note: "Caps, gills, and the forest floor." },
  { id: "funny", title: "Funny", color: "bg-burgundy", subtitle: "The frames that made me laugh", note: "Saved because they still do." },
  { id: "random", title: "Random", color: "bg-orange-rust", subtitle: "Pictures still looking for their shelf", note: "A home for the photographs that do not fit one subject." },
  { id: "landscapes", title: "Landscapes", color: "bg-dark-purple", subtitle: "Land, water, and the long horizon", note: "Places taken in from a little farther back." },
  { id: "skyscapes", title: "Skyscapes", color: "bg-bark-brown", subtitle: "Weather, light, and open air", note: "Whatever the sky was doing that day." },
  { id: "food", title: "Food", color: "bg-indigo", subtitle: "Meals worth keeping", note: "Plates, markets, and the table between them." },
  { id: "action", title: "Action", color: "bg-dark-green", subtitle: "Motion, held for a moment", note: "The second before everything moved on." }
];

// Photos come from photos.json, which lists the files inside each album folder.
const PHOTO_LIBRARY = {};
SUBJECT_ALBUMS.forEach(alb => {
  PHOTO_LIBRARY[alb.id] = [];
});

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function readableCaption(filename) {
  const withoutExt = filename.replace(/\.[^.]+$/, '');
  const cleaned = withoutExt
    .replace(/\s*\(Gallery 2560\)\s*/gi, ' ')
    .replace(/[_~]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || 'Photograph';
}

async function loadPhotoCatalog() {
  const response = await fetch('photos.json', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error('Could not load photos.json');
  }
  const catalog = await response.json();
  SUBJECT_ALBUMS.forEach(album => {
    const files = Array.isArray(catalog[album.id]) ? catalog[album.id] : [];
    PHOTO_LIBRARY[album.id] = files.map((filename, index) => ({
      id: `${album.id}::${filename}`,
      url: `${album.id}/${encodeURIComponent(filename)}`,
      caption: `${album.title}: ${readableCaption(filename)}`,
      filename
    }));
  });
}

// --- State Management Architecture Engine ---
let globalCart = JSON.parse(localStorage.getItem('photo_gallery_cart')) || [];
let globalFavs = JSON.parse(localStorage.getItem('photo_gallery_favs')) || [];
let lockedAlbums = JSON.parse(localStorage.getItem('photo_gallery_locks')) || [];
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
    const photoCount = (PHOTO_LIBRARY[album.id] || []).length;
    spine.setAttribute('aria-label', `Open the ${album.title} album, ${photoCount} photo${photoCount === 1 ? '' : 's'}. ${isLocked ? 'Currently locked.' : ''}`);
    
    spine.innerHTML = `
      <div class="spine-title" aria-hidden="true">${album.title}</div>
      <div class="spine-foot">
        <div class="spine-count" aria-hidden="true">${photoCount}</div>
      <div class="lock-icon" data-id="${album.id}" tabindex="0" role="button" 
           aria-pressed="${isLocked}" aria-label="Toggle lock for ${album.title} album. Status: ${isLocked ? 'Locked' : 'Unlocked'}">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="${isLocked ? 
            'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm1-9h-2V6c0-.55.45-1 1-1s1 .45 1 1v2z' : 
            'M12 17c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm6-9h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6-3c1.66 0 3 1.34 3 3v2h-6V6c0-1.66 1.34-3 3-3z'}" />
        </svg>
      </div>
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
    wickerBasket.setAttribute('aria-label', `Gift shop basket, ${globalCart.length} photo${globalCart.length === 1 ? '' : 's'}. Open the list of photos you have picked.`);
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
function announce(message) {
  const appStatus = document.getElementById('appStatus');
  if (!appStatus) return;
  appStatus.textContent = '';
  window.setTimeout(() => {
    appStatus.textContent = message;
  }, 30);
}

function openAlbumCanvas(albumId, isRandomizedMix = false) {
  lastFocusedElementBeforeModal = document.activeElement;
  currentActiveAlbum = albumId;
  const targetConfig = SUBJECT_ALBUMS.find(a => a.id === albumId) || { color: "bg-bark-brown", title: "Surprise Mix" };
  
  if (bookCanvasLayer) {
    bookCanvasLayer.classList.add('active');
    bookCanvasLayer.inert = false;
  }
  if (cabinView) {
    if (document.activeElement && cabinView.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    cabinView.inert = true;
  }
  
  buildFlipbookPagesDOM(targetConfig, isRandomizedMix);
  initializeStPageFlipEngine(targetConfig);

  const pool = isRandomizedMix
    ? Object.values(PHOTO_LIBRARY).flat()
    : (PHOTO_LIBRARY[targetConfig.id] || []);
  announce(`${isRandomizedMix ? 'Surprise mix' : targetConfig.title} open, ${pool.length} photo${pool.length === 1 ? '' : 's'}. The introduction is showing. Use the previous and next buttons to turn pages, or Browse to open the photographs.`);
  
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
    bookCanvasLayer.inert = true;
  }
  if (cabinView) cabinView.inert = false;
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
        photoSourcePool = photoSourcePool.concat(PHOTO_LIBRARY[alb.id] || []);
      }
    });
    photoSourcePool.sort(() => Math.random() - 0.5);
  } else {
    photoSourcePool = [...(PHOTO_LIBRARY[albumConfig.id] || [])];
  }

  if (photoSourcePool.length === 0) {
    const emptyPage = document.createElement('div');
    emptyPage.className = `page-surface ${albumConfig.color}`;
    emptyPage.innerHTML = `
      <div class="empty-album">
        <h1>${escapeHtml(albumConfig.title)}</h1>
        <p>This album does not have any photos yet.</p>
        <p>Add pictures to the <strong>${escapeHtml(albumConfig.id)}</strong> folder, then refresh this page.</p>
      </div>
    `;
    fNode.appendChild(emptyPage);
    return;
  }

  const introTitle = isRandomizedMix ? 'Surprise Me' : albumConfig.title;
  const introSubtitle = isRandomizedMix ? 'A shuffle from every open album' : (albumConfig.subtitle || '');
  const introNote = isRandomizedMix
    ? 'Locked albums stay on the shelf. Everything else is mixed in.'
    : (albumConfig.note || '');
  const photoLabel = `${photoSourcePool.length} photograph${photoSourcePool.length === 1 ? '' : 's'}`;

  const coverLeft = document.createElement('div');
  coverLeft.className = `page-surface ${albumConfig.color}`;
  coverLeft.innerHTML = `
    <div class="intro-page">
      <p class="intro-kicker">Karma Bytes Photography</p>
      <h1 class="intro-title">${escapeHtml(introTitle)}</h1>
      <p class="intro-subtitle">${escapeHtml(introSubtitle)}</p>
      <div class="intro-rule" aria-hidden="true"></div>
      <p class="intro-count">${escapeHtml(photoLabel)}</p>
      <p class="intro-note">${escapeHtml(introNote)}</p>
    </div>
  `;
  fNode.appendChild(coverLeft);

  // Table of Contents (Index Inventory Page)
  const tocPage = document.createElement('div');
  tocPage.className = `page-surface ${albumConfig.color}`;
  
  let thumbsHtml = '';
  photoSourcePool.forEach((ph, index) => {
    thumbsHtml += `<button type="button" class="toc-jump" data-target-idx="${index}" tabindex="${index === 0 ? '0' : '-1'}" aria-label="Jump to photo ${index + 1}: ${escapeHtml(ph.caption)}"><img class="toc-thumb" src="${escapeHtml(ph.url)}" alt=""></button>`;
  });

  tocPage.innerHTML = `
    <div class="toc-page">
      <h2 class="toc-heading">Index</h2>
      <div class="toc-grid" role="list">${thumbsHtml}</div>
    </div>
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
      
      gridHtml += `
        <div class="photo-container-box">
          <div class="photo-wrapper">
            <img class="photo-item" src="${escapeHtml(photo.url)}" alt="${escapeHtml(photo.caption)}" loading="lazy">
            <div class="photo-corner-bl" aria-hidden="true"></div>
            <div class="photo-corner-br" aria-hidden="true"></div>
            <div class="photo-actions-tray">
              <button type="button" class="action-bubble-btn btn-heart-hook" data-id="${escapeHtml(photo.id)}" aria-pressed="${isFaved}" aria-label="Save ${escapeHtml(photo.caption)} to favorites">
                <svg viewBox="0 0 24 24" aria-hidden="true" style="fill: ${isFaved ? '#9b1c1c' : '#2a221b'}">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              </button>
              <button type="button" class="action-bubble-btn btn-plus-hook" data-id="${escapeHtml(photo.id)}" aria-label="Add ${escapeHtml(photo.caption)} to the gift shop basket">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
              </button>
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
  
  if (typeof St === 'undefined' || !St.PageFlip) {
    nativeNode.insertAdjacentHTML('beforebegin', '<p class="empty-album" role="alert">The page-turning library did not load. Check your internet connection and reload.</p>');
    return;
  }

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
    clickEventForward: true,
    useMouseEvents: false,
    showPageCorners: false,
    disableFlipByClick: true,
    mobileScrollSupport: false
  });

  pageFlipInstance.loadFromHTML(document.querySelectorAll('#nativeFlipbookNode .page-surface'));

  // Shared Index Navigation Router Mapping
  function navigateToPageFromIndex(thumbElement) {
    const targetPhotoIdx = parseInt(thumbElement.dataset.targetIdx, 10);
    const targetPageNum = 2 + Math.floor(targetPhotoIdx / currentGridDensity);
    const spreadPage = targetPageNum - (targetPageNum % 2);
    pageFlipInstance.turnToPage(spreadPage);
  }

  const tocGrid = document.querySelector('.toc-grid');
  if (tocGrid) {
    const jumps = () => [...tocGrid.querySelectorAll('.toc-jump')];
    tocGrid.addEventListener('click', (e) => {
      const thumb = e.target.closest('.toc-jump');
      if (thumb) navigateToPageFromIndex(thumb);
    });
    tocGrid.addEventListener('keydown', (e) => {
      const thumb = e.target.closest('.toc-jump');
      if (!thumb) return;
      const items = jumps();
      const current = items.indexOf(thumb);
      let next = current;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = Math.min(items.length - 1, current + 1);
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = Math.max(0, current - 1);
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = items.length - 1;
      else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        navigateToPageFromIndex(thumb);
        return;
      } else {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      items.forEach(item => item.tabIndex = -1);
      items[next].tabIndex = 0;
      items[next].focus();
    });
  }

}

// --- Photo Operations Actions Framework Router Channels ---
function processHeartClick(heartBtn) {
  const photoId = heartBtn.dataset.id;
  const alreadySaved = globalFavs.includes(photoId);
  if (alreadySaved) {
    globalFavs = globalFavs.filter(id => id !== photoId);
    heartBtn.setAttribute('aria-pressed', 'false');
    const icon = heartBtn.querySelector('svg');
    if (icon) icon.style.fill = '#2a221b';
    ToastManager.show(heartBtn, 'Removed from favorites.');
  } else {
    globalFavs.push(photoId);
    heartBtn.setAttribute('aria-pressed', 'true');
    const icon = heartBtn.querySelector('svg');
    if (icon) icon.style.fill = '#9b1c1c';
    ToastManager.show(heartBtn, 'Saved to favorites.');
  }
  localStorage.setItem('photo_gallery_favs', JSON.stringify(globalFavs));
}

// Add Item payload parsing to print shop carts
function processPlusClick(plusBtn) {
  const photoId = plusBtn.dataset.id;
  const alreadyInBasket = globalCart.includes(photoId);
  if (!alreadyInBasket) {
    globalCart.push(photoId);
    localStorage.setItem('photo_gallery_cart', JSON.stringify(globalCart));
    updateBasketInterfaceGraphics();
  }
  ToastManager.show(plusBtn, alreadyInBasket ? 'Already in the gift shop basket.' : 'Added to the gift shop basket.');
}

document.addEventListener('click', function(e) {
  const heartBtn = e.target.closest('.btn-heart-hook');
  if (heartBtn) {
    e.stopPropagation();
    processHeartClick(heartBtn);
  }

  const plusBtn = e.target.closest('.btn-plus-hook');
  if (plusBtn) {
    e.stopPropagation();
    processPlusClick(plusBtn);
  }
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
  renderBasket();
  const dialog = document.getElementById('basketDialog');
  if (dialog && typeof dialog.showModal === 'function' && !dialog.open) {
    dialog.showModal();
  }
}

function basketStatus(message) {
  const status = document.getElementById('basketStatus');
  if (!status) return;
  status.textContent = '';
  window.setTimeout(() => {
    status.textContent = message;
  }, 30);
}

function renderBasket() {
  const list = document.getElementById('basketList');
  const emptyNote = document.getElementById('basketEmpty');
  const clearChoice = document.getElementById('basketClearChoice');
  const clearBtn = document.getElementById('btnClearBasket');
  if (!list) return;

  const known = findPhotosByIds(globalCart);
  const byId = new Map(known.map(photo => [photo.id, photo]));
  const photos = globalCart.map(id => byId.get(id) || {
    id,
    url: '',
    caption: 'A photo that is no longer in an album'
  });

  list.innerHTML = '';
  photos.forEach(photo => {
    const alreadyFav = globalFavs.includes(photo.id);
    const item = document.createElement('li');
    item.className = 'cart-item';
    item.innerHTML = `
      ${photo.url
        ? `<img src="${escapeHtml(photo.url)}" alt="">`
        : `<div class="cart-missing" aria-hidden="true"></div>`}
      <div class="cart-copy">
        <p class="cart-caption">${escapeHtml(photo.caption)}</p>
        <button type="button" class="cart-remove" data-id="${escapeHtml(photo.id)}">Remove</button>
        <div class="cart-choice" hidden>
          <p>${alreadyFav
            ? 'This photo is already a favorite. Keep it there, or just delete it?'
            : 'Move this photo to favorites?'}</p>
          <button type="button" class="cart-move" data-id="${escapeHtml(photo.id)}">${alreadyFav ? 'Keep in favorites' : 'Move to favorites'}</button>
          <button type="button" class="cart-delete" data-id="${escapeHtml(photo.id)}">No thanks, just delete</button>
        </div>
      </div>
    `;
    list.appendChild(item);
  });

  const hasItems = photos.length > 0;
  if (emptyNote) emptyNote.hidden = hasItems;
  list.hidden = !hasItems;
  if (clearBtn) clearBtn.hidden = !hasItems;
  if (!hasItems && clearChoice) clearChoice.hidden = true;
}

function rememberFavorite(photoId) {
  if (!globalFavs.includes(photoId)) {
    globalFavs.push(photoId);
    localStorage.setItem('photo_gallery_favs', JSON.stringify(globalFavs));
  }
  document.querySelectorAll('.btn-heart-hook').forEach(btn => {
    if (btn.dataset.id !== photoId) return;
    btn.setAttribute('aria-pressed', 'true');
    const icon = btn.querySelector('svg');
    if (icon) icon.style.fill = '#9b1c1c';
  });
}

function dropFromCart(photoId) {
  globalCart = globalCart.filter(id => id !== photoId);
  localStorage.setItem('photo_gallery_cart', JSON.stringify(globalCart));
  updateBasketInterfaceGraphics();
  renderBasket();
}

function findPhotosByIds(ids) {
  const found = [];
  ids.forEach(id => {
    for (const albumId of Object.keys(PHOTO_LIBRARY)) {
      const match = PHOTO_LIBRARY[albumId].find(photo => photo.id === id);
      if (match) {
        found.push(match);
        return;
      }
    }
  });
  return found;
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

function turnAlbumPage(direction) {
  if (!pageFlipInstance) return;
  const state = pageFlipInstance.getState();
  if (state !== 'read') {
    if (direction > 0) pageFlipInstance.turnToNextPage();
    else pageFlipInstance.turnToPrevPage();
    return;
  }
  if (direction > 0) pageFlipInstance.flipNext();
  else pageFlipInstance.flipPrev();
}

if (btnCloseBook) btnCloseBook.addEventListener('click', closeAlbumCanvas);
if (btnReturnTOC) {
  btnReturnTOC.addEventListener('click', () => {
    if (pageFlipInstance) pageFlipInstance.turnToPage(0);
  });
}
if (btnPrevPage) btnPrevPage.addEventListener('click', () => turnAlbumPage(-1));
if (btnNextPage) btnNextPage.addEventListener('click', () => turnAlbumPage(1));
const btnBrowse = document.getElementById('btnBrowse');
if (btnBrowse) {
  btnBrowse.addEventListener('click', () => {
    if (pageFlipInstance && pageFlipInstance.getPageCount() > 2) pageFlipInstance.turnToPage(2);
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

function applyDensity(value) {
  currentGridDensity = value;
  if (densityDisplay) densityDisplay.textContent = String(currentGridDensity);
  if (densitySelectorBox) densitySelectorBox.classList.remove('open');
  if (btnDensityToggle) {
    btnDensityToggle.setAttribute('aria-expanded', 'false');
    btnDensityToggle.setAttribute('aria-label', `Photos per page, currently ${currentGridDensity}. Activate to change.`);
  }
  document.querySelectorAll('.density-opt').forEach(opt => {
    opt.setAttribute('aria-checked', String(parseInt(opt.dataset.val, 10) === currentGridDensity));
  });
  if (currentActiveAlbum) {
    openAlbumCanvas(currentActiveAlbum, currentActiveAlbum === 'surprise_mix');
  }
}

if (btnDensityToggle) {
  btnDensityToggle.addEventListener('click', toggleDensitySelectorPanel);
}

if (densitySelectorBox) {
  densitySelectorBox.addEventListener('click', (e) => {
    const opt = e.target.closest('.density-opt');
    if (!opt) return;
    applyDensity(parseInt(opt.dataset.val, 10));
  });
}

// --- Confinement Keyboard Focus Trap Guard Loops ---
document.addEventListener('keydown', function(e) {
  if (!currentActiveAlbum || !bookCanvasLayer) return;

  if (e.key === 'Escape') {
    const basketDialog = document.getElementById('basketDialog');
    if (basketDialog && basketDialog.open) return;
    closeAlbumCanvas();
    return;
  }

  if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && pageFlipInstance) {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'BUTTON' || tag === 'A' || tag === 'INPUT') return;
    if (document.activeElement && document.activeElement.closest('.toc-grid')) return;
    e.preventDefault();
    turnAlbumPage(e.key === 'ArrowRight' ? 1 : -1);
  }

  if (e.key === 'Tab') {
    const basketDialog = document.getElementById('basketDialog');
    if (basketDialog && basketDialog.open) return;

    const focusableContent = [...bookCanvasLayer.querySelectorAll('button, [tabindex="0"]')].filter((el) => el.offsetParent !== null);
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

function clearBasket() {
  globalCart = [];
  localStorage.setItem('photo_gallery_cart', JSON.stringify(globalCart));
  updateBasketInterfaceGraphics();
  renderBasket();
}

const btnClearBasket = document.getElementById('btnClearBasket');
const btnCloseBasket = document.getElementById('btnCloseBasket');
const btnMoveAllFavs = document.getElementById('btnMoveAllFavs');
const btnDeleteAll = document.getElementById('btnDeleteAll');
const basketDialog = document.getElementById('basketDialog');
const basketList = document.getElementById('basketList');
const basketClearChoice = document.getElementById('basketClearChoice');

if (basketList) {
  basketList.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('.cart-remove');
    if (removeBtn) {
      const choice = removeBtn.parentElement.querySelector('.cart-choice');
      removeBtn.hidden = true;
      if (choice) {
        choice.hidden = false;
        const moveBtn = choice.querySelector('.cart-move');
        if (moveBtn) moveBtn.focus();
      }
      basketStatus('Choose move to favorites, or delete this photo.');
      return;
    }

    const moveBtn = e.target.closest('.cart-move');
    if (moveBtn) {
      rememberFavorite(moveBtn.dataset.id);
      dropFromCart(moveBtn.dataset.id);
      basketStatus('Moved to favorites and removed from the basket.');
      return;
    }

    const deleteBtn = e.target.closest('.cart-delete');
    if (deleteBtn) {
      dropFromCart(deleteBtn.dataset.id);
      basketStatus('Removed from the basket.');
    }
  });
}

if (btnClearBasket && basketClearChoice) {
  btnClearBasket.addEventListener('click', () => {
    basketClearChoice.hidden = false;
    if (btnMoveAllFavs) btnMoveAllFavs.focus();
    basketStatus('Move every photo to favorites, or delete them all.');
  });
}
if (btnMoveAllFavs) {
  btnMoveAllFavs.addEventListener('click', () => {
    globalCart.forEach(rememberFavorite);
    clearBasket();
    basketStatus('Moved the basket to favorites.');
  });
}
if (btnDeleteAll) {
  btnDeleteAll.addEventListener('click', () => {
    clearBasket();
    basketStatus('Basket cleared.');
  });
}
if (btnCloseBasket && basketDialog) {
  btnCloseBasket.addEventListener('click', () => basketDialog.close());
}

function explainPhotoFolders(total) {
  const help = document.getElementById('shelfHelp');
  const filled = SUBJECT_ALBUMS.filter(album => (PHOTO_LIBRARY[album.id] || []).length > 0)
    .map(album => `${album.title} has ${(PHOTO_LIBRARY[album.id] || []).length}`);
  if (!help) return;
  if (location.protocol === 'file:') {
    help.textContent = 'This page was opened as a file, so the photos cannot load. Close it and double-click start-website.bat in the karma-bytes-photography folder.';
    return;
  }
  if (!total) {
    help.textContent = 'No photos yet. Put pictures in one of the album folders (birds, flowers, random, and the others), then refresh this page.';
    return;
  }
  help.textContent = `${total} photos loaded. ${filled.join('. ')}. To add more, drop pictures into the matching folder and refresh this page.`;
}

async function startApp() {
  const shelfStatus = document.getElementById('shelfStatus');
  try {
    if (location.protocol === 'file:') {
      throw new Error('file protocol');
    }
    await loadPhotoCatalog();
    const total = Object.values(PHOTO_LIBRARY).reduce((sum, list) => sum + list.length, 0);
    explainPhotoFolders(total);
    if (shelfStatus) {
      shelfStatus.textContent = total
        ? `${total} photos loaded. Choose an album on the shelf.`
        : 'No photos found. Add pictures to an album folder, then refresh this page.';
    }
  } catch (error) {
    explainPhotoFolders(0);
    if (shelfStatus) {
      shelfStatus.textContent = location.protocol === 'file:'
        ? 'Photos did not load because the page was opened as a file. Use start-website.bat.'
        : 'The photo list could not be loaded. Start the site with start-website.bat, then reload this page.';
    }
  }
  initLibraryLayout();
  document.querySelectorAll('.density-opt').forEach(opt => {
    opt.setAttribute('role', 'menuitemradio');
    opt.setAttribute('aria-checked', String(parseInt(opt.dataset.val, 10) === currentGridDensity));
  });
}

startApp();
