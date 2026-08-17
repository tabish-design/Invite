/* -------------------------------------------------------------
 * Truva Studio - Creative Automation Controller
 * ------------------------------------------------------------- */

// Load template background image wash
const bgImage = new Image();
bgImage.src = 'bg.jpg';
bgImage.onload = () => { redraw(); };

// Load and clean logo image
const logoImage = new Image();
logoImage.src = 'logo.png?v=1.3';
logoImage.onload = () => {
  state.cleanedLogoImage = cleanLogoImage(logoImage);
  const nodeLogoImg = document.getElementById('node-logo-img');
  if (nodeLogoImg) {
    nodeLogoImg.src = state.cleanedLogoImage.toDataURL();
  }
  redraw();
};

function cleanLogoImage(img) {
  const cleanCanvas = document.createElement('canvas');
  cleanCanvas.width = img.naturalWidth;
  cleanCanvas.height = img.naturalHeight;
  const cleanCtx = cleanCanvas.getContext('2d');
  cleanCtx.drawImage(img, 0, 0);
  
  const imgData = cleanCtx.getImageData(0, 0, cleanCanvas.width, cleanCanvas.height);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i+1];
    const b = data[i+2];
    if (r < 25 && g < 25 && b < 25) {
      data[i+3] = 0;
    }
  }
  cleanCtx.putImageData(imgData, 0, 0);
  return cleanCanvas;
}

// State Object representing all flyer variable parameters
const state = {
  // Brand details
  logoLeft: 'TRUV',
  logoRight: 'TRUPARTNERS',
  headerTagline: 'OPEN HOUSE AT',
  title: 'Rustomjee Seasons',
  bannerText: '19th - 20th May  |  11 am - 7 pm  |  Unit No. 1001 B',
  
  // Highlight details
  features: [
    { icon: 'house', text: 'Fully Renovated 3.5 BHK' },
    { icon: 'balcony', text: '1 Balcony' },
    { icon: 'area', text: '1463 sq ft' },
    { icon: 'parking', text: '2 Covered Parking' }
  ],
  
  // Footer details
  footerBanner: 'Take your time to explore. Treats on us!',
  footerWeb: 'www.truva.in',
  footerPhone: '+91 86554 10717',
  footerLoc: 'Rustomjee Seasons',
  
  // Design details
  themePreset: 'truva-orange',
  customStartColor: '#ff5e36',
  customEndColor: '#f12711',
  silhouetteOpacity: 0.1,
  
  // Image editing parameters
  propertyImage: null,          // Image object
  originalImageBlob: null,      // Source blob
  removalMode: 'none',          // 'none', 'ai', 'chromakey', 'brush'
  imgScale: 1.0,
  imgX: 0,
  imgY: 100, // Default shifted down slightly
  imgRotate: 0,
  imgFade: 30, // Bottom gradient fade percentage
  imgBrightness: 100,
  imgContrast: 100,
  
  // Chroma Key Settings
  chromaKeyColor: '#ffffff',
  chromaTolerance: 30,
  chromaFeather: 10,
  
  // Manual Brush Settings
  brushSize: 25,
  brushMode: 'erase', // 'erase' or 'restore'
  
  // Processing Cache
  aiProcessedImage: null, // Canvas containing AI removed output
  maskCanvas: null,       // Canvas storing brush strokes
  maskCtx: null
};

// Theme presets definition
const themes = {
  'truva-orange': { start: '#ff6a00', end: '#ee0979', footerBg: '#d83a12', lightBg: '#fff5f0', accent: '#ff5e36' },
  'midnight-lux': { start: '#1e293b', end: '#0f172a', footerBg: '#0b0f17', lightBg: '#f1f5f9', accent: '#d97706' },
  'emerald-gold': { start: '#0f766e', end: '#042f2e', footerBg: '#021e1a', lightBg: '#f0fdfa', accent: '#fbbf24' },
  'sunset-pink': { start: '#ec4899', end: '#831843', footerBg: '#671032', lightBg: '#fdf2f8', accent: '#f472b6' },
  'ocean-blue': { start: '#2563eb', end: '#1e3a8a', footerBg: '#112260', lightBg: '#eff6ff', accent: '#60a5fa' },
  'custom': { start: '#555555', end: '#222222', footerBg: '#111111', lightBg: '#f5f5f5', accent: '#ffffff' }
};

// Icons library containing SVG paths (scaled for standard size drawing)
const icons = {
  house: (ctx, x, y, size) => {
    ctx.beginPath();
    ctx.moveTo(x + size/2, y + 2);
    ctx.lineTo(x + size - 2, y + size*0.45);
    ctx.lineTo(x + size - 4, y + size*0.45);
    ctx.lineTo(x + size - 4, y + size - 2);
    ctx.lineTo(x + 4, y + size - 2);
    ctx.lineTo(x + 4, y + size*0.45);
    ctx.lineTo(x + 2, y + size*0.45);
    ctx.closePath();
    
    // door
    ctx.moveTo(x + size/2 - 3, y + size - 2);
    ctx.lineTo(x + size/2 - 3, y + size*0.6);
    ctx.lineTo(x + size/2 + 3, y + size*0.6);
    ctx.lineTo(x + size/2 + 3, y + size - 2);
    ctx.stroke();
  },
  balcony: (ctx, x, y, size) => {
    ctx.beginPath();
    // window frame
    ctx.rect(x + 3, y + 2, size - 6, size*0.6);
    // balcony rail
    ctx.moveTo(x + 1, y + size*0.6);
    ctx.lineTo(x + size - 1, y + size*0.6);
    ctx.lineTo(x + size - 2, y + size - 2);
    ctx.lineTo(x + 2, y + size - 2);
    ctx.closePath();
    // vertical rails
    for (let i = 5; i < size - 4; i += 4) {
      ctx.moveTo(x + i, y + size*0.6);
      ctx.lineTo(x + i, y + size - 2);
    }
    ctx.stroke();
  },
  area: (ctx, x, y, size) => {
    ctx.beginPath();
    ctx.rect(x + 2, y + 2, size - 4, size - 4);
    // subdivisions / measuring grid
    ctx.moveTo(x + size/2, y + 2);
    ctx.lineTo(x + size/2, y + size - 2);
    ctx.moveTo(x + 2, y + size/2);
    ctx.lineTo(x + size - 2, y + size/2);
    // ticks
    for (let i = 4; i < size; i += 4) {
      ctx.moveTo(x + i, y + 2); ctx.lineTo(x + i, y + 5);
      ctx.moveTo(x + 2, y + i); ctx.lineTo(x + 5, y + i);
    }
    ctx.stroke();
  },
  parking: (ctx, x, y, size) => {
    ctx.beginPath();
    // car garage structure
    ctx.moveTo(x + 2, y + size - 2);
    ctx.lineTo(x + 2, y + size*0.4);
    ctx.lineTo(x + size/2, y + 2);
    ctx.lineTo(x + size - 2, y + size*0.4);
    ctx.lineTo(x + size - 2, y + size - 2);
    // car shape inside
    ctx.rect(x + 5, y + size*0.55, size - 10, size*0.35);
    // wheels
    ctx.arc(x + 7, y + size - 2, 2, 0, Math.PI * 2);
    ctx.arc(x + size - 7, y + size - 2, 2, 0, Math.PI * 2);
    ctx.stroke();
  },
  bed: (ctx, x, y, size) => {
    ctx.beginPath();
    ctx.moveTo(x + 2, y + size - 4);
    ctx.lineTo(x + 2, y + size*0.3);
    ctx.lineTo(x + size - 2, y + size*0.3);
    ctx.lineTo(x + size - 2, y + size - 4);
    // pillow
    ctx.rect(x + 4, y + size*0.4, 6, 4);
    ctx.rect(x + size - 10, y + size*0.4, 6, 4);
    // bed sheet line
    ctx.moveTo(x + 2, y + size*0.6);
    ctx.lineTo(x + size - 2, y + size*0.6);
    ctx.stroke();
  },
  bath: (ctx, x, y, size) => {
    ctx.beginPath();
    // tub
    ctx.moveTo(x + 2, y + size*0.45);
    ctx.lineTo(x + size - 2, y + size*0.45);
    ctx.arcTo(x + size - 2, y + size - 4, x + size/2, y + size - 4, 4);
    ctx.arcTo(x + 2, y + size - 4, x + 2, y + size*0.45, 4);
    ctx.closePath();
    // shower head
    ctx.moveTo(x + size - 4, y + size*0.45);
    ctx.lineTo(x + size - 4, y + 3);
    ctx.lineTo(x + size - 8, y + 3);
    ctx.stroke();
  },
  tree: (ctx, x, y, size) => {
    ctx.beginPath();
    // trunk
    ctx.moveTo(x + size/2, y + size - 2);
    ctx.lineTo(x + size/2, y + size*0.65);
    // leaves
    ctx.moveTo(x + size/2, y + 2);
    ctx.bezierCurveTo(x + size*0.1, y + size*0.2, x + size*0.2, y + size*0.65, x + size/2, y + size*0.65);
    ctx.moveTo(x + size/2, y + 2);
    ctx.bezierCurveTo(x + size*0.9, y + size*0.2, x + size*0.8, y + size*0.65, x + size/2, y + size*0.65);
    ctx.stroke();
  },
  star: (ctx, x, y, size) => {
    ctx.beginPath();
    let rot = Math.PI / 2 * 3;
    let cx = x + size/2;
    let cy = y + size/2;
    let spikes = 5;
    let outerRadius = size/2 - 1;
    let innerRadius = size/4;
    let step = Math.PI / spikes;

    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      let px = cx + Math.cos(rot) * outerRadius;
      let py = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(px, py);
      rot += step;

      px = cx + Math.cos(rot) * innerRadius;
      py = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(px, py);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.stroke();
  },
  globe: (ctx, x, y, size) => {
    ctx.beginPath();
    ctx.arc(x + size/2, y + size/2, size/2 - 1, 0, Math.PI * 2);
    ctx.moveTo(x + 1, y + size/2);
    ctx.lineTo(x + size - 1, y + size/2);
    ctx.moveTo(x + size/2, y + 1);
    ctx.lineTo(x + size/2, y + size - 1);
    ctx.stroke();
  },
  phone: (ctx, x, y, size) => {
    ctx.beginPath();
    ctx.rect(x + size*0.25, y + 1, size*0.5, size - 2, 3);
    ctx.moveTo(x + size*0.25, y + size*0.8);
    ctx.lineTo(x + size*0.75, y + size*0.8);
    ctx.arc(x + size/2, y + size*0.9, 1, 0, Math.PI * 2);
    ctx.stroke();
  },
  pin: (ctx, x, y, size) => {
    ctx.beginPath();
    let cx = x + size/2;
    let cy = y + size*0.38;
    ctx.arc(cx, cy, size*0.3, 0, Math.PI, true);
    ctx.lineTo(cx, y + size - 2);
    ctx.closePath();
    ctx.arc(cx, cy, size*0.1, 0, Math.PI * 2);
    ctx.stroke();
  }
};

// Library for loading AI model dynamically
let removeBackgroundModule = null;
async function loadAIBackgroundRemoval() {
  if (!removeBackgroundModule) {
    const module = await import('https://cdn.jsdelivr.net/npm/@imgly/background-removal/+esm');
    removeBackgroundModule = module.removeBackground;
  }
  return removeBackgroundModule;
}

// -------------------------------------------------------------
// SELECTORS & UI ELEMENTS
// -------------------------------------------------------------
const canvas = document.getElementById('creative-canvas');
const ctx = canvas.getContext('2d');
const fileInput = document.getElementById('file-input');
const dropzone = document.getElementById('dropzone');
const imageControls = document.getElementById('image-controls');
const removalModeSelect = document.getElementById('select-removal-mode');
const aiLoadingOverlay = document.getElementById('ai-loading-overlay');
const aiStatusText = document.getElementById('ai-status-text');

// Key panels
const chromakeyControls = document.getElementById('chromakey-controls');
const brushControls = document.getElementById('brush-controls');
const customThemeColors = document.getElementById('custom-theme-colors');

// UI Form Inputs
const inputLogoLeft = document.getElementById('input-logo-left');
const inputLogoRight = document.getElementById('input-logo-right');
const inputHeader = document.getElementById('input-header');
const inputTitle = document.getElementById('input-title');
const inputBanner = document.getElementById('input-banner');
const inputFooterBanner = document.getElementById('input-footer-banner');
const inputFooterWeb = document.getElementById('input-footer-web');
const inputFooterPhone = document.getElementById('input-footer-phone');
const inputFooterLoc = document.getElementById('input-footer-loc');

// Sliders and output numbers
const sliders = {
  imgScale: { el: document.getElementById('slider-img-scale'), val: document.getElementById('val-img-scale'), suffix: 'x' },
  imgX: { el: document.getElementById('slider-img-x'), val: document.getElementById('val-img-x'), suffix: 'px' },
  imgY: { el: document.getElementById('slider-img-y'), val: document.getElementById('val-img-y'), suffix: 'px' },
  imgRotate: { el: document.getElementById('slider-img-rotate'), val: document.getElementById('val-img-rotate'), suffix: '°' },
  imgFade: { el: document.getElementById('slider-img-fade'), val: document.getElementById('val-img-fade'), suffix: '%' },
  imgBrightness: { el: document.getElementById('slider-img-brightness'), val: document.getElementById('val-img-brightness'), suffix: '%' },
  imgContrast: { el: document.getElementById('slider-img-contrast'), val: document.getElementById('val-img-contrast'), suffix: '%' },
  chromaTolerance: { el: document.getElementById('slider-chroma-tolerance'), val: document.getElementById('val-chroma-tolerance'), suffix: '' },
  chromaFeather: { el: document.getElementById('slider-chroma-feather'), val: document.getElementById('val-chroma-feather'), suffix: '' },
  brushSize: { el: document.getElementById('slider-brush-size'), val: document.getElementById('val-brush-size'), suffix: ' px' },
  silhouetteOpacity: { el: document.getElementById('slider-silhouette-opacity'), val: document.getElementById('val-silhouette-opacity'), suffix: '%' }
};

// Features form inputs
const featureInputsContainer = document.getElementById('feature-inputs-container');

// DOM Overlay Nodes
const overlayLayer = document.getElementById('overlay-layer');
const nodeLogoLeft = document.getElementById('node-logo-left');
const nodeLogoRight = document.getElementById('node-logo-right');
const nodeHeader = document.getElementById('node-header');
const nodeTitle = document.getElementById('node-title');
const nodeBanner = document.getElementById('node-banner');
const nodeFooterBanner = document.getElementById('node-footer-banner');
const nodeFooterWeb = document.getElementById('node-footer-web');
const nodeFooterPhone = document.getElementById('node-footer-phone');
const nodeFooterLoc = document.getElementById('node-footer-loc');

// Action Buttons
const btnDownloadPng = document.getElementById('btn-download-png');
const btnReset = document.getElementById('btn-reset');
const btnClearBrush = document.getElementById('btn-clear-brush');
const eyedropperTrigger = document.getElementById('eyedropper-trigger');
const colorPickerKey = document.getElementById('color-picker-key');
const brushModeErase = document.getElementById('brush-mode-erase');
const brushModeRestore = document.getElementById('brush-mode-restore');

// Indicators
const eyedropperIndicator = document.getElementById('eyedropper-indicator');
const brushCursor = document.getElementById('brush-cursor');

// Helper flags
let isDrawing = false;
let isEyedropping = false;

// -------------------------------------------------------------
// RENDERING ENGINE
// -------------------------------------------------------------

// Main Composite Draw Function
function drawFlyer(scaleFactor = 1) {
  const w = canvas.width * scaleFactor;
  const h = canvas.height * scaleFactor;
  
  // Set dimensions if drawing for export, otherwise keep base canvas sizes
  let drawCanvas = canvas;
  let drawCtx = ctx;
  
  if (scaleFactor > 1) {
    drawCanvas = document.createElement('canvas');
    drawCanvas.width = w;
    drawCanvas.height = h;
    drawCtx = drawCanvas.getContext('2d');
  }
  
  const currentTheme = themes[state.themePreset];
  const startColor = state.themePreset === 'custom' ? state.customStartColor : currentTheme.start;
  const endColor = state.themePreset === 'custom' ? state.customEndColor : currentTheme.end;
  const footerBgColor = state.themePreset === 'custom' ? '#111' : currentTheme.footerBg;
  const lightBgColor = state.themePreset === 'custom' ? '#fff' : currentTheme.lightBg;
  const accentColor = state.themePreset === 'custom' ? '#fff' : currentTheme.accent;

  // 1. Draw Background Image (with color tint matching the selected theme)
  if (bgImage.complete && bgImage.naturalWidth > 0) {
    drawCtx.drawImage(bgImage, 0, 0, w, h);
    
    // Overlay color tint on top of the image to brand it dynamically
    if (state.themePreset !== 'truva-orange') {
      drawCtx.save();
      const bgGrad = drawCtx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, startColor);
      bgGrad.addColorStop(1, endColor);
      drawCtx.fillStyle = bgGrad;
      
      // Use 'color' blend mode to wash the image colors while preserving details
      drawCtx.globalCompositeOperation = 'color'; 
      drawCtx.fillRect(0, 0, w, h);
      drawCtx.restore();
    }
  } else {
    // Fallback: draw linear gradient background
    const grad = drawCtx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, startColor);
    grad.addColorStop(1, endColor);
    drawCtx.fillStyle = grad;
    drawCtx.fillRect(0, 0, w, h);
    
    // Draw building silhouettes as fallback
    if (state.silhouetteOpacity > 0) {
      drawCtx.save();
      drawCtx.fillStyle = 'rgba(0, 0, 0, ' + state.silhouetteOpacity + ')';
      const numBuildings = 6;
      const bWidth = w / numBuildings;
      for (let i = 0; i < numBuildings; i++) {
        const heights = [0.45, 0.6, 0.52, 0.68, 0.58, 0.72];
        const bHeight = h * heights[i % heights.length];
        const bx = i * bWidth;
        const by = h - bHeight;
        drawCtx.fillRect(bx + 4 * scaleFactor, by, bWidth - 8 * scaleFactor, bHeight);
        
        drawCtx.fillStyle = 'rgba(255, 255, 255, ' + (state.silhouetteOpacity * 0.4) + ')';
        const cols = 4;
        const rows = 12;
        const wWidth = (bWidth - 16 * scaleFactor) / cols;
        const wHeight = (bHeight - 40 * scaleFactor) / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            drawCtx.fillRect(
              bx + 8 * scaleFactor + c * (wWidth + 2 * scaleFactor),
              by + 20 * scaleFactor + r * (wHeight + 4 * scaleFactor),
              wWidth,
              wHeight
            );
          }
        }
        drawCtx.fillStyle = 'rgba(0, 0, 0, ' + state.silhouetteOpacity + ')';
      }
      drawCtx.restore();
    }
  }

  // 2. Draw Property Image (uploaded photo) with filters & masking
  if (state.propertyImage) {
    const finalPropImage = processPropertyImage();
    if (finalPropImage) {
      drawCtx.save();
      
      const cx = w/2 + state.imgX * scaleFactor;
      const cy = h/2 + state.imgY * scaleFactor;
      
      drawCtx.translate(cx, cy);
      drawCtx.rotate(state.imgRotate * Math.PI / 180);
      
      const dw = finalPropImage.width * state.imgScale * scaleFactor;
      const dh = finalPropImage.height * state.imgScale * scaleFactor;
      
      drawCtx.filter = `brightness(${state.imgBrightness}%) contrast(${state.imgContrast}%)`;
      drawCtx.drawImage(finalPropImage, -dw/2, -dh/2, dw, dh);
      drawCtx.restore();
    }
  }

  // 3. Draw Background Bars/Shapes (Cream Tagline bar and Bottom footer bar)
  const subFooterH = h * 0.045;
  const subFooterY = h - subFooterH - h * 0.05;
  const footerH = h * 0.05;
  const footerY = h - footerH;
  
  // A. Cream strip for tagline
  drawCtx.fillStyle = lightBgColor;
  drawCtx.fillRect(0, subFooterY, w, subFooterH);
  
  // B. Dark bar for contact details
  drawCtx.fillStyle = footerBgColor;
  drawCtx.fillRect(0, footerY, w, footerH);

  // 4. Draw texts, details, banner, icons, and logo divider ONLY for export high-res download
  // In live preview (scaleFactor === 1), these are rendered in DOM overlay, avoiding ghosting/double text clutter.
  if (scaleFactor > 1) {
    // A. Logo section (Y = 6.8%) - Draw Selected Image Logo
    const logoY = h * 0.08;
    const startX = w * 0.085;
    
    if (state.cleanedLogoImage) {
      const logoH = 26 * scaleFactor;
      const logoW = (state.cleanedLogoImage.width / state.cleanedLogoImage.height) * logoH;
      drawCtx.drawImage(state.cleanedLogoImage, startX, logoY - logoH/2, logoW, logoH);
    }

    // B. Header Tagline (Y = 14.5%) - Left Aligned (Semibold)
    drawCtx.font = `600 ${15 * scaleFactor}px 'Poppins'`;
    drawCtx.textAlign = 'left';
    drawCtx.fillStyle = 'white';
    drawCtx.letterSpacing = `${1.5 * scaleFactor}px`;
    drawCtx.fillText(state.headerTagline, w * 0.085, h * 0.155);
    drawCtx.letterSpacing = '0px';

    // C. Title (Y = 18.2%) - Left Aligned (Larger Font, Semibold)
    drawCtx.font = `600 ${48 * scaleFactor}px 'Poppins'`;
    drawCtx.fillStyle = 'white';
    drawCtx.textAlign = 'left';
    
    const titleLines = splitTextIntoLines(drawCtx, state.title, w * 0.83);
    let titleY = h * 0.205;
    titleLines.forEach(line => {
      drawCtx.fillText(line, w * 0.085, titleY);
      titleY += 56 * scaleFactor;
    });

    // D. Details White Banner (Y = 36.5%)
    const bannerY = h * 0.365;
    const bannerHeight = 44 * scaleFactor;
    const bannerMargin = w * 0.085;
    const bannerWidth = w - bannerMargin * 2;
    
    drawCtx.fillStyle = 'white';
    drawCtx.fillRect(bannerMargin, bannerY, bannerWidth, bannerHeight);
    
    drawCtx.fillStyle = '#111111';
    drawCtx.font = `600 ${14.5 * scaleFactor}px 'Poppins'`;
    drawCtx.fillText(state.bannerText, w/2, bannerY + bannerHeight/2 + 1);

    // E. Highlights Feature List (Y = 48.5%)
    const listX = w * 0.085;
    let itemY = h * 0.50;
    
    state.features.forEach((feat, index) => {
      drawCtx.save();
      drawCtx.strokeStyle = 'white';
      drawCtx.lineWidth = 2 * scaleFactor;
      drawCtx.lineCap = 'round';
      drawCtx.lineJoin = 'round';
      
      const iconSize = 18 * scaleFactor;
      if (icons[feat.icon]) {
        icons[feat.icon](drawCtx, listX, itemY - iconSize/2, iconSize);
      }
      
      drawCtx.fillStyle = 'white';
      drawCtx.textAlign = 'left';
      drawCtx.textBaseline = 'middle';
      drawCtx.font = `500 ${15 * scaleFactor}px 'Poppins'`;
      drawCtx.fillText(feat.text, listX + 32 * scaleFactor, itemY);
      
      drawCtx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      drawCtx.lineWidth = 1 * scaleFactor;
      drawCtx.beginPath();
      drawCtx.moveTo(listX, itemY + 10 * scaleFactor);
      drawCtx.lineTo(listX + w * 0.40, itemY + 10 * scaleFactor);
      drawCtx.stroke();
      
      drawCtx.restore();
      itemY += 24 * scaleFactor;
    });

    // F. Footer tagline text
    drawCtx.textAlign = 'center';
    drawCtx.textBaseline = 'middle';
    drawCtx.font = `400 ${14 * scaleFactor}px 'Poppins'`;
    
    const textRaw = state.footerBanner;
    const boldMarker = "Treats on us!";
    if (textRaw.includes(boldMarker)) {
      const parts = textRaw.split(boldMarker);
      drawCtx.fillStyle = '#4b5563';
      const regWidth = drawCtx.measureText(parts[0]).width;
      
      drawCtx.font = `700 ${14 * scaleFactor}px 'Poppins'`;
      drawCtx.fillStyle = accentColor;
      const boldWidth = drawCtx.measureText(boldMarker).width;
      
      const totalW = regWidth + boldWidth;
      const startTextX = (w - totalW) / 2;
      
      drawCtx.textAlign = 'left';
      drawCtx.font = `400 ${14 * scaleFactor}px 'Poppins'`;
      drawCtx.fillStyle = '#4b5563';
      drawCtx.fillText(parts[0], startTextX, subFooterY + subFooterH/2);
      
      drawCtx.font = `700 ${14 * scaleFactor}px 'Poppins'`;
      drawCtx.fillStyle = accentColor;
      drawCtx.fillText(boldMarker, startTextX + regWidth, subFooterY + subFooterH/2);
    } else {
      drawCtx.fillStyle = accentColor;
      drawCtx.fillText(textRaw, w/2, subFooterY + subFooterH/2);
    }

    // G. Footer Contacts
    drawCtx.strokeStyle = 'white';
    drawCtx.lineWidth = 1.5 * scaleFactor;
    drawCtx.lineCap = 'round';
    drawCtx.lineJoin = 'round';
    
    drawCtx.font = `600 ${13.5 * scaleFactor}px 'Poppins'`;
    drawCtx.fillStyle = 'white';
    drawCtx.textAlign = 'left';
    drawCtx.textBaseline = 'middle';
    
    const iconS = 15 * scaleFactor;
    
    const item1W = iconS + 6 * scaleFactor + drawCtx.measureText(state.footerWeb).width;
    const item2W = iconS + 6 * scaleFactor + drawCtx.measureText(state.footerPhone).width;
    const item3W = iconS + 6 * scaleFactor + drawCtx.measureText(state.footerLoc).width;
    const sepW = drawCtx.measureText("|").width;
    
    const totalBarWidth = item1W + 12 * scaleFactor + sepW + 12 * scaleFactor + item2W + 12 * scaleFactor + sepW + 12 * scaleFactor + item3W;
    let footerX = (w - totalBarWidth) / 2;
    
    icons.globe(drawCtx, footerX, footerY + footerH/2 - iconS/2, iconS);
    drawCtx.fillText(state.footerWeb, footerX + iconS + 4 * scaleFactor, footerY + footerH/2);
    footerX += item1W + 10 * scaleFactor;
    
    drawCtx.fillStyle = 'rgba(255,255,255,0.4)';
    drawCtx.textAlign = 'center';
    drawCtx.fillText("|", footerX, footerY + footerH/2);
    footerX += 10 * scaleFactor;
    
    drawCtx.fillStyle = 'white';
    drawCtx.textAlign = 'left';
    icons.phone(drawCtx, footerX, footerY + footerH/2 - iconS/2, iconS);
    drawCtx.fillText(state.footerPhone, footerX + iconS + 4 * scaleFactor, footerY + footerH/2);
    footerX += item2W + 10 * scaleFactor;
    
    drawCtx.fillStyle = 'rgba(255,255,255,0.4)';
    drawCtx.textAlign = 'center';
    drawCtx.fillText("|", footerX, footerY + footerH/2);
    footerX += 10 * scaleFactor;
    
    drawCtx.fillStyle = 'white';
    drawCtx.textAlign = 'left';
    icons.pin(drawCtx, footerX, footerY + footerH/2 - iconS/2, iconS);
    drawCtx.fillText(state.footerLoc, footerX + iconS + 4 * scaleFactor, footerY + footerH/2);
  }

  if (scaleFactor > 1) {
    return drawCanvas;
  }
}

// Helper to wrap title text neatly inside bounds
function splitTextIntoLines(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let currentLine = words[0] || "";
  
  for (let i = 1; i < words.length; i++) {
    const word = words[i];
    const width = ctx.measureText(currentLine + " " + word).width;
    if (width < maxWidth) {
      currentLine += " " + word;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }
  lines.push(currentLine);
  return lines;
}

// Trigger live canvas redraw
function redraw() {
  drawFlyer();
}

// -------------------------------------------------------------
// IMAGE PROCESSING PIPELINE
// -------------------------------------------------------------

// Process property image based on state removal modes, scaling, and mask layers
function processPropertyImage() {
  if (!state.propertyImage) return null;
  
  const img = state.propertyImage;
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  
  // 1. Create a workspace canvas for the image
  const procCanvas = document.createElement('canvas');
  procCanvas.width = iw;
  procCanvas.height = ih;
  const pCtx = procCanvas.getContext('2d');
  
  // Draw base image source based on removal mode
  if (state.removalMode === 'ai' && state.aiProcessedImage) {
    pCtx.drawImage(state.aiProcessedImage, 0, 0);
  } else {
    pCtx.drawImage(img, 0, 0);
  }
  
  // 2. Apply Chroma Key (Color Erase) if enabled
  if (state.removalMode === 'chromakey') {
    const imgData = pCtx.getImageData(0, 0, iw, ih);
    const data = imgData.data;
    
    // Parse key color hex to rgb
    const keyRGB = hexToRgb(state.chromaKeyColor) || { r: 255, g: 255, b: 255 };
    const tol = state.chromaTolerance;
    const feather = state.chromaFeather;
    
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i+1];
      const b = data[i+2];
      
      // Euclidean distance in RGB color space
      const dist = Math.sqrt(
        Math.pow(r - keyRGB.r, 2) + 
        Math.pow(g - keyRGB.g, 2) + 
        Math.pow(b - keyRGB.b, 2)
      );
      
      if (dist < tol) {
        data[i+3] = 0; // Fully transparent
      } else if (dist < tol + feather) {
        // Linear interpolation for soft edges (feathering)
        const alpha = ((dist - tol) / feather) * 255;
        data[i+3] = Math.min(data[i+3], alpha);
      }
    }
    pCtx.putImageData(imgData, 0, 0);
  }
  
  // 3. Apply Manual Brush Mask (Destination-In compositing)
  if (state.maskCanvas) {
    pCtx.save();
    pCtx.globalCompositeOperation = 'destination-in';
    pCtx.drawImage(state.maskCanvas, 0, 0);
    pCtx.restore();
  }
  
  // 4. Apply Bottom gradient blend fade-out
  if (state.imgFade > 0) {
    pCtx.save();
    pCtx.globalCompositeOperation = 'destination-out';
    
    const fadeHeight = ih * (state.imgFade / 100);
    const grad = pCtx.createLinearGradient(0, ih - fadeHeight, 0, ih);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,1)'); // destination-out maps 1 to full transparent
    
    pCtx.fillStyle = grad;
    pCtx.fillRect(0, ih - fadeHeight, iw, fadeHeight);
    pCtx.restore();
  }
  
  return procCanvas;
}

// Parse hex string to RGB object
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

// Convert RGB to HEX helper
function rgbToHex(r, g, b) {
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// -------------------------------------------------------------
// COORDINATE MAPPING (MOUSE TO SOURCE IMAGE PLANE)
// -------------------------------------------------------------

// Converts screen mouse location on canvas back into actual property image pixel coordinates
function getCoordsOnPropertyImage(mx, my) {
  if (!state.propertyImage) return null;
  
  const w = canvas.width;
  const h = canvas.height;
  
  // Center translation offset
  const cx = w/2 + state.imgX;
  const cy = h/2 + state.imgY;
  
  // 1. Shift by center offsets
  const tx = mx - cx;
  const ty = my - cy;
  
  // 2. Rotate back (reverse of state.imgRotate)
  const rad = -state.imgRotate * Math.PI / 180;
  const rx = tx * Math.cos(rad) - ty * Math.sin(rad);
  const ry = tx * Math.sin(rad) + ty * Math.cos(rad);
  
  // 3. Scale back
  const ix = rx / state.imgScale;
  const iy = ry / state.imgScale;
  
  // 4. Translate back to top-left of image
  const imgW = state.propertyImage.naturalWidth;
  const imgH = state.propertyImage.naturalHeight;
  
  const px = Math.round(ix + imgW/2);
  const py = Math.round(iy + imgH/2);
  
  return { x: px, y: py, inBounds: (px >= 0 && px < imgW && py >= 0 && py < imgH) };
}

// -------------------------------------------------------------
// EVENT HANDLERS & SYNCHRONIZATION
// -------------------------------------------------------------

// Setup inputs bi-directional binding
function setupBindings() {
  
  // Bi-directional binding helper
  function bindInputText(inputEl, overlayEl, statePropName) {
    if (!inputEl || !overlayEl) return;
    // Sync Input to Overlay & Canvas state
    inputEl.addEventListener('input', (e) => {
      state[statePropName] = e.target.value;
      overlayEl.innerText = e.target.value;
      redraw();
    });
    
    // Sync Overlay contenteditable to Input & Canvas state
    overlayEl.addEventListener('input', (e) => {
      state[statePropName] = e.target.innerText;
      inputEl.value = e.target.innerText;
      redraw();
    });
  }

  // Bind Text controls
  bindInputText(inputLogoLeft, nodeLogoLeft, 'logoLeft');
  bindInputText(inputLogoRight, nodeLogoRight, 'logoRight');
  bindInputText(inputHeader, nodeHeader, 'headerTagline');
  bindInputText(inputBanner, nodeBanner, 'bannerText');
  bindInputText(inputFooterWeb, nodeFooterWeb, 'footerWeb');
  bindInputText(inputFooterPhone, nodeFooterPhone, 'footerPhone');
  bindInputText(inputFooterLoc, nodeFooterLoc, 'footerLoc');

  // Bind Property Title (with multi-line rendering support)
  inputTitle.addEventListener('input', (e) => {
    state.title = e.target.value;
    nodeTitle.innerText = e.target.value;
    redraw();
  });
  nodeTitle.addEventListener('input', (e) => {
    state.title = e.target.innerText;
    inputTitle.value = e.target.innerText;
    redraw();
  });

  // Bind Footer tag line (custom formatting)
  inputFooterBanner.addEventListener('input', (e) => {
    state.footerBanner = e.target.value;
    // Overlay updates html directly to preserve bold
    nodeFooterBanner.innerHTML = e.target.value.replace("Treats on us!", "<strong style='font-weight:700;'>Treats on us!</strong>");
    redraw();
  });
  nodeFooterBanner.addEventListener('input', (e) => {
    state.footerBanner = e.target.innerText;
    inputFooterBanner.value = e.target.innerText;
    redraw();
  });

  // Setup highlights inputs
  const highlightForms = featureInputsContainer.querySelectorAll('.feature-item-form');
  highlightForms.forEach(form => {
    const index = parseInt(form.getAttribute('data-index'));
    const input = form.querySelector('.feature-text-input');
    const overlayNode = document.getElementById(`node-feat-text-${index}`);
    
    input.addEventListener('input', (e) => {
      state.features[index].text = e.target.value;
      overlayNode.innerText = e.target.value;
      redraw();
    });
    
    overlayNode.addEventListener('input', (e) => {
      state.features[index].text = e.target.innerText;
      input.value = e.target.innerText;
      redraw();
    });
    
    // Icon selectors binding
    const selectorWrapper = form.querySelector('.icon-selector-wrapper');
    const selectBtn = selectorWrapper.querySelector('.icon-select-btn');
    const dropdown = selectorWrapper.querySelector('.icon-dropdown');
    
    selectBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      // Toggle dropdown
      document.querySelectorAll('.icon-dropdown').forEach(d => {
        if (d !== dropdown) d.classList.remove('show');
      });
      dropdown.classList.toggle('show');
    });
    
    dropdown.addEventListener('click', (e) => {
      const opt = e.target.closest('.icon-option');
      if (opt) {
        const iconName = opt.getAttribute('data-icon');
        state.features[index].icon = iconName;
        
        // Update button SVG
        selectBtn.innerHTML = opt.innerHTML;
        // Update overlay SVG
        document.getElementById(`node-feat-icon-${index}`).innerHTML = opt.innerHTML;
        
        dropdown.classList.remove('show');
        redraw();
      }
    });
  });
  
  // Close dropdowns on document click
  document.addEventListener('click', () => {
    document.querySelectorAll('.icon-dropdown').forEach(d => d.classList.remove('show'));
  });

  // Accordion Expand/Collapse logic
  const accordionHeaders = document.querySelectorAll('.accordion-header');
  accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      item.classList.toggle('active');
    });
  });

  // Sliders binding
  Object.keys(sliders).forEach(key => {
    const slider = sliders[key];
    slider.el.addEventListener('input', (e) => {
      let val = parseFloat(e.target.value);
      state[key] = val;
      
      // Update sidebar indicator value
      slider.val.innerText = val + (slider.suffix || '');
      
      redraw();
    });
  });

  // Theme presets binding
  const themeBtns = document.querySelectorAll('.theme-btn');
  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      themeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const themeName = btn.getAttribute('data-theme');
      state.themePreset = themeName;
      
      if (themeName === 'custom') {
        customThemeColors.classList.remove('hidden');
      } else {
        customThemeColors.classList.add('hidden');
      }
      
      // Update HTML overlay fonts and contrast colors based on theme accent
      updateThemeStyling();
      redraw();
    });
  });
  
  // Custom Color Pickers
  document.getElementById('color-custom-start').addEventListener('input', (e) => {
    state.customStartColor = e.target.value;
    redraw();
  });
  document.getElementById('color-custom-end').addEventListener('input', (e) => {
    state.customEndColor = e.target.value;
    redraw();
  });
  
  // Background removal mode selector
  removalModeSelect.addEventListener('change', async (e) => {
    const val = e.target.value;
    state.removalMode = val;
    
    // Hide all sub panels first
    chromakeyControls.classList.add('hidden');
    brushControls.classList.add('hidden');
    aiLoadingOverlay.classList.add('hidden');
    isEyedropping = false;
    eyedropperTrigger.classList.remove('active');
    eyedropperIndicator.classList.add('hidden');
    canvas.style.cursor = 'default';
    
    if (val === 'chromakey') {
      chromakeyControls.classList.remove('hidden');
    } else if (val === 'brush') {
      brushControls.classList.remove('hidden');
      // Initialize mask canvas if empty
      initMaskCanvas();
    } else if (val === 'ai') {
      aiLoadingOverlay.classList.remove('hidden');
      await triggerAIBackgroundRemoval();
    }
    
    redraw();
  });

  // Eyedropper select trigger
  eyedropperTrigger.addEventListener('click', () => {
    isEyedropping = !isEyedropping;
    eyedropperTrigger.classList.toggle('active', isEyedropping);
    
    if (isEyedropping) {
      canvas.style.cursor = 'crosshair';
    } else {
      canvas.style.cursor = 'default';
      eyedropperIndicator.classList.add('hidden');
    }
  });
  
  // Color Picker input manual changes
  colorPickerKey.addEventListener('input', (e) => {
    state.chromaKeyColor = e.target.value;
    redraw();
  });

  // Brush Erase/Restore toggle
  brushModeErase.addEventListener('click', () => {
    state.brushMode = 'erase';
    brushModeErase.classList.add('active');
    brushModeRestore.classList.remove('active');
  });
  
  brushModeRestore.addEventListener('click', () => {
    state.brushMode = 'restore';
    brushModeRestore.classList.add('active');
    brushModeErase.classList.remove('active');
  });

  // Clear manual brush paths
  btnClearBrush.addEventListener('click', () => {
    if (confirm("Are you sure you want to reset all custom brush strokes?")) {
      initMaskCanvas(true);
      redraw();
    }
  });

  // Reset all settings button
  btnReset.addEventListener('click', () => {
    if (confirm("Reset template details back to original defaults?")) {
      window.location.reload();
    }
  });

  // Download high res trigger
  btnDownloadPng.addEventListener('click', () => {
    downloadPNG();
  });
}

// -------------------------------------------------------------
// IMAGE UPLOAD & DROPZONE LOGIC
// -------------------------------------------------------------
function setupUploader() {
  
  // Dropzone drag-n-drop event handlers
  ['dragenter', 'dragover'].forEach(name => {
    dropzone.addEventListener(name, (e) => {
      e.preventDefault();
      dropzone.style.borderColor = 'var(--primary-hover)';
      dropzone.style.backgroundColor = 'rgba(255,94,54,0.08)';
    }, false);
  });
  
  ['dragleave', 'drop'].forEach(name => {
    dropzone.addEventListener(name, (e) => {
      e.preventDefault();
      dropzone.style.borderColor = 'var(--primary-color)';
      dropzone.style.backgroundColor = 'rgba(255, 94, 54, 0.02)';
    }, false);
  });
  
  dropzone.addEventListener('drop', (e) => {
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleImageFile(file);
    }
  });
  
  dropzone.addEventListener('click', () => {
    fileInput.click();
  });
  
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      handleImageFile(file);
    }
  });
}

// Main image file loader
function handleImageFile(file) {
  state.originalImageBlob = file;
  
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      state.propertyImage = img;
      
      // Enable settings panel controls
      imageControls.classList.remove('disabled-controls');
      removalModeSelect.removeAttribute('disabled');
      
      // Auto-fit properties reset
      state.imgScale = 1.0;
      state.imgX = 0;
      state.imgY = 100;
      state.imgRotate = 0;
      state.imgFade = 30;
      state.aiProcessedImage = null;
      
      // Sync UI sliders
      syncSlidersUI();
      
      // Reset mask canvas for manual brush
      initMaskCanvas(true);
      
      // Set dropzone indicator text
      dropzone.querySelector('span').innerText = `IMAGE LOADED (${img.naturalWidth}x${img.naturalHeight})`;
      dropzone.querySelector('p').innerText = file.name;
      
      // If AI mode was already selected, trigger immediately
      if (state.removalMode === 'ai') {
        triggerAIBackgroundRemoval();
      } else {
        redraw();
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// Initialize or clear manual mask canvas
function initMaskCanvas(forceClear = false) {
  if (!state.propertyImage) return;
  
  const iw = state.propertyImage.naturalWidth;
  const ih = state.propertyImage.naturalHeight;
  
  if (!state.maskCanvas || forceClear || state.maskCanvas.width !== iw || state.maskCanvas.height !== ih) {
    state.maskCanvas = document.createElement('canvas');
    state.maskCanvas.width = iw;
    state.maskCanvas.height = ih;
    state.maskCtx = state.maskCanvas.getContext('2d');
    
    // Fill mask canvas with solid white (meaning solid/no opacity removal)
    state.maskCtx.fillStyle = '#ffffff';
    state.maskCtx.fillRect(0, 0, iw, ih);
  }
}

// -------------------------------------------------------------
// BACK-END PROCESSING (AI WORKER)
// -------------------------------------------------------------
async function triggerAIBackgroundRemoval() {
  if (!state.originalImageBlob) return;
  
  aiLoadingOverlay.classList.remove('hidden');
  aiStatusText.innerText = "Downloading local AI model (~70MB)...";
  
  try {
    const removeBackground = await loadAIBackgroundRemoval();
    aiStatusText.innerText = "Running background detection model...";
    
    const resultBlob = await removeBackground(state.originalImageBlob, {
      progress: (stage, progress) => {
        const percent = Math.round(progress * 100);
        if (stage.includes('fetch')) {
          aiStatusText.innerText = `Fetching model files: ${percent}%`;
        } else {
          aiStatusText.innerText = `Analyzing layout: ${percent}%`;
        }
      }
    });
    
    // Load result blob into Image cache
    const imgUrl = URL.createObjectURL(resultBlob);
    const aiImg = new Image();
    
    aiImg.onload = () => {
      state.aiProcessedImage = aiImg;
      aiLoadingOverlay.classList.add('hidden');
      redraw();
    };
    aiImg.src = imgUrl;
    
  } catch (error) {
    console.error("AI Removal failed: ", error);
    alert("AI background removal failed (CORS or hardware limitation). Falling back to Chroma Key or Manual Brush.");
    state.removalMode = 'none';
    removalModeSelect.value = 'none';
    aiLoadingOverlay.classList.add('hidden');
    redraw();
  }
}

// -------------------------------------------------------------
// INTERACTIVE BRUSH & EYEDROPPER LISTENERS
// -------------------------------------------------------------
function setupCanvasInteractions() {
  const container = document.getElementById('creative-card-container');
  
  // Cursor follow ring on hover (Manual brush mode)
  container.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    
    // Eyedropper indicator positioning
    if (isEyedropping) {
      eyedropperIndicator.classList.remove('hidden');
      eyedropperIndicator.style.left = mx + 'px';
      eyedropperIndicator.style.top = my + 'px';
      
      // Get preview pixel color directly under cursor
      const canvasScale = canvas.width / rect.width;
      const cx = mx * canvasScale;
      const cy = my * canvasScale;
      const pixel = ctx.getImageData(cx, cy, 1, 1).data;
      const hexColor = rgbToHex(pixel[0], pixel[1], pixel[2]);
      eyedropperIndicator.style.backgroundColor = hexColor;
    } else {
      eyedropperIndicator.classList.add('hidden');
    }
    
    // Brush outline indicator positioning
    if (state.removalMode === 'brush' && state.propertyImage) {
      brushCursor.classList.remove('hidden');
      
      // Scale coordinates to fit current container size
      const scale = rect.width / canvas.width;
      // Brush size visual representation on screen
      const visualSize = state.brushSize * state.imgScale * scale;
      
      brushCursor.style.width = visualSize + 'px';
      brushCursor.style.height = visualSize + 'px';
      brushCursor.style.left = mx + 'px';
      brushCursor.style.top = my + 'px';
    } else {
      brushCursor.classList.add('hidden');
    }
    
    // Draw brush strokes if dragging mouse
    if (isDrawing && state.removalMode === 'brush' && state.propertyImage) {
      const canvasScale = canvas.width / rect.width;
      const px = mx * canvasScale;
      const py = my * canvasScale;
      
      // Translate to image pixel coordinates
      const imgPos = getCoordsOnPropertyImage(px, py);
      if (imgPos) {
        drawMaskStroke(imgPos.x, imgPos.y);
      }
    }
  });
  
  container.addEventListener('mouseleave', () => {
    eyedropperIndicator.classList.add('hidden');
    brushCursor.classList.add('hidden');
    isDrawing = false;
  });

  container.addEventListener('mousedown', (e) => {
    const rect = container.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    
    const canvasScale = canvas.width / rect.width;
    const px = mx * canvasScale;
    const py = my * canvasScale;

    // Eyedropper click handler
    if (isEyedropping) {
      e.preventDefault();
      
      // Read target pixel color
      const pixel = ctx.getImageData(px, py, 1, 1).data;
      const hexColor = rgbToHex(pixel[0], pixel[1], pixel[2]);
      
      state.chromaKeyColor = hexColor;
      colorPickerKey.value = hexColor;
      
      // Toggle eyedropper mode off
      isEyedropping = false;
      eyedropperTrigger.classList.remove('active');
      eyedropperIndicator.classList.add('hidden');
      canvas.style.cursor = 'default';
      
      redraw();
      return;
    }
    
    // Brush start handler
    if (state.removalMode === 'brush' && state.propertyImage) {
      e.preventDefault();
      isDrawing = true;
      
      const imgPos = getCoordsOnPropertyImage(px, py);
      if (imgPos) {
        drawMaskStroke(imgPos.x, imgPos.y, true);
      }
    }
  });

  window.addEventListener('mouseup', () => {
    isDrawing = false;
  });
}

// Draw actual stroke paths on mask canvas in source dimensions
function drawMaskStroke(imgX, imgY, isStart = false) {
  if (!state.maskCtx) return;
  
  state.maskCtx.save();
  
  if (state.brushMode === 'erase') {
    state.maskCtx.globalCompositeOperation = 'destination-out';
  } else {
    state.maskCtx.globalCompositeOperation = 'source-over';
    state.maskCtx.fillStyle = '#ffffff';
    state.maskCtx.strokeStyle = '#ffffff';
  }
  
  state.maskCtx.lineWidth = state.brushSize;
  state.maskCtx.lineCap = 'round';
  state.maskCtx.lineJoin = 'round';
  
  if (isStart) {
    state.maskCtx.beginPath();
    state.maskCtx.arc(imgX, imgY, state.brushSize/2, 0, Math.PI * 2);
    state.maskCtx.fill();
    state._lastStrokeX = imgX;
    state._lastStrokeY = imgY;
  } else if (state._lastStrokeX !== undefined) {
    state.maskCtx.beginPath();
    state.maskCtx.moveTo(state._lastStrokeX, state._lastStrokeY);
    state.maskCtx.lineTo(imgX, imgY);
    state.maskCtx.stroke();
    state._lastStrokeX = imgX;
    state._lastStrokeY = imgY;
  }
  
  state.maskCtx.restore();
  redraw();
}

// -------------------------------------------------------------
// DOWNLOADING & EXPORT UTILITIES
// -------------------------------------------------------------
function downloadPNG() {
  // Generate at high-resolution 2x multiplier (1080 x 1620 px)
  const highResCanvas = drawFlyer(2);
  
  // Trigger file download
  const link = document.createElement('a');
  link.download = `${state.title.replace(/\s+/g, '_')}_Truva_Creative.png`;
  link.href = highResCanvas.toDataURL('image/png');
  link.click();
}

// -------------------------------------------------------------
// UI HELPER FUNCTIONS
// -------------------------------------------------------------
function syncSlidersUI() {
  Object.keys(sliders).forEach(key => {
    const slider = sliders[key];
    slider.el.value = state[key];
    slider.val.innerText = state[key] + (slider.suffix || '');
  });
}

function updateThemeStyling() {
  const currentTheme = themes[state.themePreset];
  const accentColor = state.themePreset === 'custom' ? state.customStartColor : currentTheme.accent;
  
  // Set primary color css variable dynamically so forms adjust highlights
  document.documentElement.style.setProperty('--primary-color', accentColor);
  document.documentElement.style.setProperty('--primary-glow', accentColor + '40');
}

// -------------------------------------------------------------
// INITIALIZATION
// -------------------------------------------------------------
function init() {
  // Sync sliders display on load
  syncSlidersUI();
  updateThemeStyling();
  
  // Setup inputs & bindings
  setupBindings();
  setupUploader();
  setupCanvasInteractions();
  
  // Wait for Google Fonts to be loaded, then draw base template
  document.fonts.ready.then(() => {
    redraw();
  });
}

// Start Application
window.addEventListener('DOMContentLoaded', init);
