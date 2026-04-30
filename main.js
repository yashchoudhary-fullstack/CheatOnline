import './style.css';

// Use Vite's glob to dynamically import all images from the directory
const aiContext = import.meta.glob('./images/ai/*.{jpg,jpeg,png,webp,gif,avif,svg}', { eager: true, query: '?url', import: 'default' });
const phpContext = import.meta.glob('./images/php/*.{jpg,jpeg,png,webp,gif,avif,svg}', { eager: true, query: '?url', import: 'default' });

function getImagesForContext(context) {
  return Object.keys(context)
    .sort((a, b) => {
      // Attempt to sort numerically if the filenames contain numbers (e.g., 1.jpg, 2.jpg, 10.jpg)
      const matchA = a.match(/\d+/);
      const matchB = b.match(/\d+/);
      const numA = matchA ? parseInt(matchA[0]) : 0;
      const numB = matchB ? parseInt(matchB[0]) : 0;
      
      if (numA !== numB) return numA - numB;
      return a.localeCompare(b);
    })
    .map(key => context[key]);
}

const pdfData = {
  ai: getImagesForContext(aiContext),
  php: getImagesForContext(phpContext)
};

// State
let currentPdf = 'ai';
let imageUrls = pdfData[currentPdf];
let currentPage = 1;
let totalPages = imageUrls.length;
let zoomLevel = 1.0;
const ZOOM_STEP = 0.1;
const MIN_ZOOM = 0.1;
const MAX_ZOOM = 5.0;

// DOM Elements
const pagesContainer = document.getElementById('pages-container');
const viewerContainer = document.getElementById('viewer-container');
const loadingState = document.getElementById('loading-state');
const pageInput = document.getElementById('page-input');
const totalPagesSpan = document.getElementById('total-pages');
const zoomLevelSpan = document.getElementById('zoom-level');
const zoomInBtn = document.getElementById('zoom-in');
const zoomOutBtn = document.getElementById('zoom-out');

// Initialize Viewer
let listenersAttached = false;

function init() {
  loadPdf('ai');
  
  if (!listenersAttached) {
    setupScrollSpy();
    setupEventListeners();
    setupPdfSelector();
    listenersAttached = true;
  }
}

function setupPdfSelector() {
  const pdfSelector = document.getElementById('pdf-selector');
  if (pdfSelector) {
    pdfSelector.addEventListener('change', (e) => {
      loadPdf(e.target.value);
    });
  }
}

function loadPdf(pdfName) {
  currentPdf = pdfName;
  imageUrls = pdfData[currentPdf];
  currentPage = 1;
  totalPages = imageUrls.length;
  zoomLevel = 1.0;
  applyZoom();
  
  if (totalPages > 0) {
    loadingState.style.display = 'none';
    totalPagesSpan.textContent = totalPages;
    pageInput.max = totalPages;
    pageInput.value = currentPage;
    renderPages();
    viewerContainer.scrollTo({ top: 0 });
    
    // Automatically optimize zoom for the device
    setTimeout(() => {
      if (window.innerWidth < 768) {
        fitToWidth();
      } else {
        fitToPage(); // Default to fitting the whole page on PC
        if(zoomLevel < 0.5) zoomLevel = 0.5; // Prevent it from being too tiny
        applyZoom();
      }
    }, 50);
    
  } else {
    // If no images, keep the loading state
    loadingState.style.display = 'block';
    totalPagesSpan.textContent = '0';
    pagesContainer.innerHTML = '';
  }
}

function renderPages() {
  pagesContainer.innerHTML = '';
  
  imageUrls.forEach((url, index) => {
    const pageNum = index + 1;
    
    const pageDiv = document.createElement('div');
    pageDiv.className = 'page';
    pageDiv.id = `page-${pageNum}`;
    pageDiv.dataset.page = pageNum;
    
    const img = document.createElement('img');
    img.src = url;
    img.alt = `Page ${pageNum}`;
    
    // Once image loads, adjust the page div aspect ratio if needed,
    // but the CSS handles it gracefully.
    img.onload = () => {
      // Optional: Adjust page height based on aspect ratio
      // const ratio = img.naturalHeight / img.naturalWidth;
      // pageDiv.style.minHeight = `${800 * ratio}px`;
    };
    
    pageDiv.appendChild(img);
    pagesContainer.appendChild(pageDiv);
  });
}

function setupScrollSpy() {
  viewerContainer.addEventListener('scroll', () => {
    // Find the page mostly in view
    const pages = document.querySelectorAll('.page');
    let closestPage = 1;
    let minDistance = Infinity;
    
    const viewerCenter = viewerContainer.scrollTop + (viewerContainer.clientHeight / 2);
    
    pages.forEach(page => {
      const pageTop = page.offsetTop * zoomLevel;
      const pageHeight = page.clientHeight * zoomLevel;
      const pageCenter = pageTop + (pageHeight / 2);
      
      const distance = Math.abs(viewerCenter - pageCenter);
      
      if (distance < minDistance) {
        minDistance = distance;
        closestPage = parseInt(page.dataset.page);
      }
    });
    
    if (currentPage !== closestPage) {
      currentPage = closestPage;
      pageInput.value = currentPage;
    }
  });
}

function scrollToPage(pageNum) {
  if (pageNum < 1 || pageNum > totalPages) return;
  
  const pageElement = document.getElementById(`page-${pageNum}`);
  if (pageElement) {
    // Calculate position considering the zoom
    const top = pageElement.offsetTop * zoomLevel;
    viewerContainer.scrollTo({
      top: top,
      behavior: 'smooth'
    });
  }
}

function applyZoom() {
  document.documentElement.style.setProperty('--zoom-level', zoomLevel);
  zoomLevelSpan.textContent = `${Math.round(zoomLevel * 100)}%`;
}

function fitToWidth() {
  // 40 is padding (20px each side), 20 is approximate scrollbar width
  const targetWidth = viewerContainer.clientWidth - 60; 
  zoomLevel = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, targetWidth / 800));
  applyZoom();
}

function fitToPage() {
  const targetHeight = viewerContainer.clientHeight - 40;
  zoomLevel = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, targetHeight / 1131));
  applyZoom();
}

function setupEventListeners() {
  const fitWidthBtn = document.getElementById('fit-width-btn');
  const fitPageBtn = document.getElementById('fit-page-btn');
  
  if (fitWidthBtn) fitWidthBtn.addEventListener('click', fitToWidth);
  if (fitPageBtn) fitPageBtn.addEventListener('click', fitToPage);

  // Page Input
  pageInput.addEventListener('change', (e) => {
    let val = parseInt(e.target.value);
    if (isNaN(val)) val = currentPage;
    if (val < 1) val = 1;
    if (val > totalPages) val = totalPages;
    
    e.target.value = val;
    scrollToPage(val);
  });
  
  // Enter key in page input
  pageInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
      pageInput.blur(); // Triggers change event
    }
  });
  
  // Zoom Controls
  zoomInBtn.addEventListener('click', () => {
    if (zoomLevel < MAX_ZOOM) {
      zoomLevel = Math.min(MAX_ZOOM, zoomLevel + ZOOM_STEP);
      applyZoom();
    }
  });
  
  zoomOutBtn.addEventListener('click', () => {
    if (zoomLevel > MIN_ZOOM) {
      zoomLevel = Math.max(MIN_ZOOM, zoomLevel - ZOOM_STEP);
      applyZoom();
    }
  });
  
  // Ctrl + Wheel to zoom
  viewerContainer.addEventListener('wheel', (e) => {
    if (e.ctrlKey) {
      e.preventDefault(); // Prevent default browser zoom
      
      if (e.deltaY < 0) {
        // Scroll up
        if (zoomLevel < MAX_ZOOM) {
          zoomLevel = Math.min(MAX_ZOOM, zoomLevel + ZOOM_STEP);
          applyZoom();
        }
      } else {
        // Scroll down
        if (zoomLevel > MIN_ZOOM) {
          zoomLevel = Math.max(MIN_ZOOM, zoomLevel - ZOOM_STEP);
          applyZoom();
        }
      }
    }
  }, { passive: false });
}

// Start
init();
