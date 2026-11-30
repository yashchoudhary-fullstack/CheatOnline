import './style.css';
import { DOCUMENTS } from './practicalsData.js';

// Dynamically import all images for the 5 PDFs via Vite
const imageContexts = {
  dcn: import.meta.glob('./images/dcn/*.{jpg,jpeg,png,webp,gif,avif,svg}', { eager: true, query: '?url', import: 'default' }),
  'adv-java': import.meta.glob('./images/adv-java/*.{jpg,jpeg,png,webp,gif,avif,svg}', { eager: true, query: '?url', import: 'default' }),
  dbms: import.meta.glob('./images/dbms/*.{jpg,jpeg,png,webp,gif,avif,svg}', { eager: true, query: '?url', import: 'default' }),
  'web-tech': import.meta.glob('./images/web-tech/*.{jpg,jpeg,png,webp,gif,avif,svg}', { eager: true, query: '?url', import: 'default' }),
  'vsc-java': import.meta.glob('./images/vsc-java/*.{jpg,jpeg,png,webp,gif,avif,svg}', { eager: true, query: '?url', import: 'default' }),
};

function getImagesForContext(context) {
  return Object.keys(context)
    .sort((a, b) => {
      const matchA = a.match(/(\d+)\.[^.]+$/);
      const matchB = b.match(/(\d+)\.[^.]+$/);
      const numA = matchA ? parseInt(matchA[1], 10) : 0;
      const numB = matchB ? parseInt(matchB[1], 10) : 0;
      if (numA !== numB) return numA - numB;
      return a.localeCompare(b);
    })
    .map((key) => context[key]);
}

const pdfImages = {};
for (const doc of DOCUMENTS) {
  pdfImages[doc.id] = getImagesForContext(imageContexts[doc.id] || {});
}

// State
let currentPdfId = DOCUMENTS[0].id;
let imageUrls = pdfImages[currentPdfId] || [];
let currentPage = 1;
let totalPages = imageUrls.length;
let zoomLevel = 1.0;
const ZOOM_STEP = 0.1;
const MIN_ZOOM = 0.2;
const MAX_ZOOM = 4.0;

// DOM Elements
const pdfSelector = document.getElementById('pdf-selector');
const pagesContainer = document.getElementById('pages-container');
const viewerContainer = document.getElementById('viewer-container');
const pageInput = document.getElementById('page-input');
const totalPagesSpan = document.getElementById('total-pages');
const zoomLevelSpan = document.getElementById('zoom-level');
const zoomInBtn = document.getElementById('zoom-in');
const zoomOutBtn = document.getElementById('zoom-out');
const sidebar = document.getElementById('sidebar');
const sidebarList = document.getElementById('sidebar-list');
const sidebarToggle = document.getElementById('sidebar-toggle');
const sidebarClose = document.getElementById('sidebar-close');
const copyToast = document.getElementById('copy-toast');
const copyToastText = document.getElementById('copy-toast-text');

let toastTimer = null;
let listenersAttached = false;

function showToast(message) {
  copyToastText.textContent = message;
  copyToast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    copyToast.classList.remove('show');
  }, 2200);
}

async function copyTextToClipboard(text, btn, defaultHtml, toastMsg) {
  let success = false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      success = true;
    }
  } catch {
    success = false;
  }

  if (!success) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      success = document.execCommand('copy');
    } catch {
      success = false;
    }
    document.body.removeChild(textarea);
  }

  if (success) {
    if (btn) {
      btn.classList.add('copied');
      btn.innerHTML = `<span class="material-symbols-outlined">check</span> Copied!`;
      setTimeout(() => {
        btn.classList.remove('copied');
        btn.innerHTML = defaultHtml;
      }, 1800);
    }
    showToast(toastMsg || 'Copied to clipboard!');
  } else {
    showToast('Copy failed — please try Show Code');
  }
}

function getCombinedPracticalText(practical) {
  if (practical.files.length === 1) {
    return practical.files[0].code;
  }
  return practical.files
    .map((f) => `/* ===== ${f.name} ===== */\n${f.code}`)
    .join('\n\n');
}

function populateSelector() {
  pdfSelector.innerHTML = '';
  DOCUMENTS.forEach((doc) => {
    const opt = document.createElement('option');
    opt.value = doc.id;
    opt.textContent = doc.label;
    pdfSelector.appendChild(opt);
  });
  pdfSelector.value = currentPdfId;
}

function renderSidebar(doc) {
  sidebarList.innerHTML = '';
  const unitLabel = doc.id === 'dbms' ? 'Question' : 'Practical';

  doc.practicals.forEach((prac) => {
    const item = document.createElement('div');
    item.className = 'sidebar-item';
    item.title = `Jump to ${unitLabel} ${prac.number} (Page ${prac.startPage})`;

    const info = document.createElement('div');
    info.className = 'sidebar-item-info';
    info.innerHTML = `
      <div class="sidebar-item-num">${unitLabel} ${prac.number} • Page ${prac.startPage}${prac.endPage > prac.startPage ? `–${prac.endPage}` : ''}</div>
      <div class="sidebar-item-title">${prac.title}</div>
    `;
    info.addEventListener('click', () => {
      scrollToPage(prac.startPage);
      if (window.innerWidth <= 768) {
        sidebar.classList.add('collapsed');
      }
    });

    const quickCopyBtn = document.createElement('button');
    quickCopyBtn.className = 'sidebar-copy-btn';
    quickCopyBtn.title = `Copy ${unitLabel} ${prac.number}`;
    const defaultIcon = `<span class="material-symbols-outlined">content_copy</span>`;
    quickCopyBtn.innerHTML = defaultIcon;
    quickCopyBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const text = getCombinedPracticalText(prac);
      copyTextToClipboard(text, null, defaultIcon, `${unitLabel} ${prac.number} copied!`);
      quickCopyBtn.classList.add('copied');
      quickCopyBtn.innerHTML = `<span class="material-symbols-outlined">check</span>`;
      setTimeout(() => {
        quickCopyBtn.classList.remove('copied');
        quickCopyBtn.innerHTML = defaultIcon;
      }, 1800);
    });

    item.appendChild(info);
    item.appendChild(quickCopyBtn);
    sidebarList.appendChild(item);
  });
}

function createCopyCard(practical, docId) {
  const unitLabel = docId === 'dbms' ? 'Question' : 'Practical';
  const card = document.createElement('div');
  card.className = 'copy-card';
  card.id = `copy-practical-${practical.number}`;

  const header = document.createElement('div');
  header.className = 'copy-card-header';

  const meta = document.createElement('div');
  meta.className = 'copy-card-meta';
  meta.innerHTML = `
    <div class="copy-card-tag">${unitLabel} ${practical.number} Complete • One-Click Copy</div>
    <div class="copy-card-title">${practical.title}</div>
  `;

  const actions = document.createElement('div');
  actions.className = 'copy-card-actions';

  const copyBtn = document.createElement('button');
  copyBtn.className = 'copy-btn';
  const isMulti = practical.files.length > 1;
  const copyLabel = isMulti
    ? `Copy All (${practical.files.length} Files)`
    : `Copy ${unitLabel} ${practical.number}`;
  const defaultBtnHtml = `<span class="material-symbols-outlined">content_copy</span> ${copyLabel}`;
  copyBtn.innerHTML = defaultBtnHtml;

  const combinedText = getCombinedPracticalText(practical);
  copyBtn.addEventListener('click', () => {
    copyTextToClipboard(
      combinedText,
      copyBtn,
      defaultBtnHtml,
      `${unitLabel} ${practical.number} copied to clipboard!`
    );
  });

  const toggleBtn = document.createElement('button');
  toggleBtn.className = 'toggle-code-btn';
  toggleBtn.innerHTML = `<span class="material-symbols-outlined">code</span> Show Code`;

  const preview = document.createElement('div');
  preview.className = 'code-preview';
  const pre = document.createElement('pre');
  pre.textContent = combinedText;
  preview.appendChild(pre);

  toggleBtn.addEventListener('click', () => {
    const isOpen = preview.classList.toggle('open');
    toggleBtn.innerHTML = isOpen
      ? `<span class="material-symbols-outlined">visibility_off</span> Hide Code`
      : `<span class="material-symbols-outlined">code</span> Show Code`;
  });

  actions.appendChild(copyBtn);
  actions.appendChild(toggleBtn);
  header.appendChild(meta);
  header.appendChild(actions);
  card.appendChild(header);

  if (isMulti) {
    const fileRow = document.createElement('div');
    fileRow.className = 'file-buttons-row';
    practical.files.forEach((f) => {
      const fBtn = document.createElement('button');
      fBtn.className = 'file-copy-btn';
      const defaultFileHtml = `<span class="material-symbols-outlined">description</span> Copy ${f.name}`;
      fBtn.innerHTML = defaultFileHtml;
      fBtn.addEventListener('click', () => {
        copyTextToClipboard(
          f.code,
          fBtn,
          defaultFileHtml,
          `Copied ${f.name} (${unitLabel} ${practical.number})!`
        );
      });
      fileRow.appendChild(fBtn);
    });
    card.appendChild(fileRow);
  }

  card.appendChild(preview);
  return card;
}

function renderPages(doc) {
  pagesContainer.innerHTML = '';

  imageUrls.forEach((url, index) => {
    const pageNum = index + 1;

    const pageDiv = document.createElement('div');
    pageDiv.className = 'page';
    pageDiv.id = `page-${pageNum}`;
    pageDiv.dataset.page = pageNum;

    const img = document.createElement('img');
    img.src = url;
    img.alt = `${doc.shortLabel} - Page ${pageNum}`;
    img.loading = pageNum <= 3 ? 'eager' : 'lazy';

    const badge = document.createElement('span');
    badge.className = 'page-badge';
    badge.textContent = `Page ${pageNum}`;

    pageDiv.appendChild(img);
    pageDiv.appendChild(badge);
    pagesContainer.appendChild(pageDiv);

    // Insert One-Click Copy Card immediately after the ending page of each practical
    const endingPracticals = doc.practicals.filter((p) => p.endPage === pageNum);
    endingPracticals.forEach((prac) => {
      pagesContainer.appendChild(createCopyCard(prac, doc.id));
    });
  });
}

function loadPdf(pdfId) {
  const doc = DOCUMENTS.find((d) => d.id === pdfId) || DOCUMENTS[0];
  currentPdfId = doc.id;
  imageUrls = pdfImages[currentPdfId] || [];
  currentPage = 1;
  totalPages = imageUrls.length;
  zoomLevel = 1.0;
  applyZoom();
  renderSidebar(doc);

  if (totalPages > 0) {
    totalPagesSpan.textContent = totalPages;
    pageInput.max = totalPages;
    pageInput.value = currentPage;
    renderPages(doc);
    viewerContainer.scrollTo({ top: 0 });

    setTimeout(() => {
      if (window.innerWidth < 768) {
        fitToWidth();
      } else {
        fitToPage();
        if (zoomLevel < 0.6) zoomLevel = 0.6;
        applyZoom();
      }
    }, 50);
  } else {
    totalPagesSpan.textContent = '0';
    pagesContainer.innerHTML = '<div class="loading-state"><p>No pages found.</p></div>';
  }
}

function setupScrollSpy() {
  viewerContainer.addEventListener('scroll', () => {
    const pages = document.querySelectorAll('.page');
    let closestPage = 1;
    let minDistance = Infinity;

    const viewerCenter = viewerContainer.scrollTop + viewerContainer.clientHeight / 2;

    pages.forEach((page) => {
      const pageCenter = page.offsetTop + page.clientHeight / 2;
      const distance = Math.abs(viewerCenter - pageCenter);

      if (distance < minDistance) {
        minDistance = distance;
        closestPage = parseInt(page.dataset.page, 10);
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
    viewerContainer.scrollTo({
      top: Math.max(0, pageElement.offsetTop - 12),
      behavior: 'smooth',
    });
  }
}

function applyZoom() {
  document.documentElement.style.setProperty('--zoom-level', zoomLevel);
  zoomLevelSpan.textContent = `${Math.round(zoomLevel * 100)}%`;
}

function fitToWidth() {
  const targetWidth = viewerContainer.clientWidth - 40;
  zoomLevel = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, targetWidth / 800));
  applyZoom();
}

function fitToPage() {
  const targetHeight = viewerContainer.clientHeight - 40;
  zoomLevel = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, targetHeight / 1131));
  applyZoom();
}

function setupEventListeners() {
  pdfSelector.addEventListener('change', (e) => {
    loadPdf(e.target.value);
  });

  sidebarToggle.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
  });

  sidebarClose.addEventListener('click', () => {
    sidebar.classList.add('collapsed');
  });

  const fitWidthBtn = document.getElementById('fit-width-btn');
  const fitPageBtn = document.getElementById('fit-page-btn');
  const printBtn = document.getElementById('print-btn');

  if (fitWidthBtn) fitWidthBtn.addEventListener('click', fitToWidth);
  if (fitPageBtn) fitPageBtn.addEventListener('click', fitToPage);
  if (printBtn) printBtn.addEventListener('click', () => window.print());

  pageInput.addEventListener('change', (e) => {
    let val = parseInt(e.target.value, 10);
    if (isNaN(val)) val = currentPage;
    if (val < 1) val = 1;
    if (val > totalPages) val = totalPages;
    e.target.value = val;
    scrollToPage(val);
  });

  pageInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
      pageInput.blur();
    }
  });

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

  viewerContainer.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) {
        e.preventDefault();
        if (e.deltaY < 0 && zoomLevel < MAX_ZOOM) {
          zoomLevel = Math.min(MAX_ZOOM, zoomLevel + ZOOM_STEP);
          applyZoom();
        } else if (e.deltaY > 0 && zoomLevel > MIN_ZOOM) {
          zoomLevel = Math.max(MIN_ZOOM, zoomLevel - ZOOM_STEP);
          applyZoom();
        }
      }
    },
    { passive: false }
  );
}

function init() {
  if (window.innerWidth <= 900) {
    sidebar.classList.add('collapsed');
  }
  populateSelector();
  loadPdf(currentPdfId);

  if (!listenersAttached) {
    setupScrollSpy();
    setupEventListeners();
    listenersAttached = true;
  }
}

init();
