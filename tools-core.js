/**
 * imagecon - Client-Side Suite Core Javascript
 * Manages functional, local browser-based execution for:
 * 1. Image Resizer (Aspect ratios / Custom Units px, %, cm)
 * 2. JPG to PNG Converter (Lossless exports)
 * 3. PNG to JPG Converter (Solid-backdrop flatten rendering)
 * 4. WebP Converter (High fidelity modern block encoding)
 * 5. Background Remover (Local RGB Euclidean distance matrix filters)
 */

(function () {
  'use strict';

  // ==========================================
  // SHARED COMPREHENSIVE UTILITIES
  // ==========================================

  function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    const dm = i === 0 ? 0 : 1;
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  function loadImageElement(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = function(e) {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Selected file is not a valid viewable image.'));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error('Unable to read image into local memory allocation stream.'));
      reader.readAsDataURL(file);
    });
  }

  async function convertHEICIfNeeded(file) {
    if (file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif')) {
      if (typeof window.heic2any === 'undefined') {
        const loaderPromise = new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js';
          script.onload = resolve;
          script.onerror = () => reject(new Error('CDN failed to load HEIC to JPEG compiler module. Please stay online to parse HEIC files.'));
          document.head.appendChild(script);
        });
        await loaderPromise;
      }
      try {
        const result = await window.heic2any({
          blob: file,
          toType: 'image/jpeg',
          quality: 0.85
        });
        return Array.isArray(result) ? result[0] : result;
      } catch (err) {
        throw new Error('HEIC Parsing Error: ' + (err.message || err));
      }
    }
    return file;
  }

  function simulateLoaderProgress(fillEl, textEl, labelTemplate, onDone) {
    if (!fillEl) return { finish: (fn) => fn && fn(), abort: () => {} };
    let pct = 0;
    fillEl.style.width = '0%';
    if (textEl) textEl.textContent = 'Initializing canvas streams...';
    
    const interval = setInterval(() => {
      if (pct < 90) {
        pct += Math.floor(Math.random() * 10) + 3;
        if (pct > 90) pct = 90;
        fillEl.style.width = pct + '%';
        if (textEl) textEl.textContent = labelTemplate.replace('{n}', pct);
      }
    }, 100);

    return {
      finish: (completedMessage = 'Task completed successfully.') => {
        clearInterval(interval);
        fillEl.style.width = '100%';
        if (textEl) textEl.textContent = completedMessage;
        setTimeout(() => {
          if (onDone) onDone();
        }, 150);
      },
      abort: () => {
        clearInterval(interval);
        fillEl.style.width = '0%';
      }
    };
  }

  // ==========================================
  // MODULE 1: IMAGE RESIZER SYSTEM
  // ==========================================

  const resState = {
    file: null,
    originalWidth: 0,
    originalHeight: 0,
    unit: 'px', // 'px' | 'percent' | 'cm'
    aspectLocked: true
  };

  function initImageResizer() {
    const uploadZone = document.getElementById('resUploadZone');
    const fileInput = document.getElementById('resFileInput');
    const fileInfoPanel = document.getElementById('resFileInfoPanel');
    const widthInput = document.getElementById('resWidthInput');
    const heightInput = document.getElementById('resHeightInput');
    const aspectCheckbox = document.getElementById('resAspectCheckbox');
    const executeBtn = document.getElementById('resExecuteBtn');

    if (!uploadZone || !fileInput) return;

    uploadZone.addEventListener('click', () => fileInput.click());
    
    uploadZone.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });

    fileInput.addEventListener('change', async (e) => {
      if (e.target.files && e.target.files[0]) {
        const rawFile = e.target.files[0];
        try {
          const file = await convertHEICIfNeeded(rawFile);
          const img = await loadImageElement(file);
          
          resState.file = file;
          resState.originalWidth = img.width;
          resState.originalHeight = img.height;

          // Fill specs info
          document.getElementById('resInfoName').textContent = rawFile.name;
          document.getElementById('resInfoSize').textContent = formatFileSize(rawFile.size);
          document.getElementById('resInfoDims').textContent = `${img.width} x ${img.height} px`;
          fileInfoPanel.style.display = 'block';

          // Unlock fields & set baseline px values
          widthInput.disabled = false;
          heightInput.disabled = false;
          executeBtn.disabled = false;

          resState.unit = 'px';
          document.getElementById('resUnitSelect').value = 'px';
          updateResUnitLabels('px');

          widthInput.value = img.width;
          heightInput.value = img.height;

          // Hide prior results
          document.getElementById('resResultCard').hidden = true;

        } catch (err) {
          alert('Failed to load image: ' + err.message);
        }
      }
    });

    // Handle interactive manual inputs
    widthInput.addEventListener('input', () => {
      if (resState.aspectLocked && resState.originalWidth > 0) {
        const ratio = resState.originalWidth / resState.originalHeight;
        const currentW = parseFloat(widthInput.value) || 0;
        if (currentW > 0) {
          heightInput.value = (currentW / ratio).toFixed(resState.unit === 'cm' ? 2 : 0);
        }
      }
    });

    heightInput.addEventListener('input', () => {
      if (resState.aspectLocked && resState.originalHeight > 0) {
        const ratio = resState.originalWidth / resState.originalHeight;
        const currentH = parseFloat(heightInput.value) || 0;
        if (currentH > 0) {
          widthInput.value = (currentH * ratio).toFixed(resState.unit === 'cm' ? 2 : 0);
        }
      }
    });

    aspectCheckbox.addEventListener('change', (e) => {
      resState.aspectLocked = e.target.checked;
    });

    window.handleResDrop = function (e) {
      e.preventDefault();
      uploadZone.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        fileInput.files = e.dataTransfer.files;
        fileInput.dispatchEvent(new Event('change'));
      }
    };

    window.handleUnitChange = function (newUnit) {
      if (!resState.file) return;
      
      const currentUnit = resState.unit;
      resState.unit = newUnit;
      updateResUnitLabels(newUnit);

      // Recalculate original width/height represented in the chosen unit
      if (newUnit === 'px') {
        widthInput.value = resState.originalWidth;
        heightInput.value = resState.originalHeight;
      } else if (newUnit === 'percent') {
        widthInput.value = '100';
        heightInput.value = '100';
      } else if (newUnit === 'cm') {
        // At 300 DPI, pixels to cm is: pixels * 2.54 / 300
        widthInput.value = (resState.originalWidth * 2.54 / 300).toFixed(2);
        heightInput.value = (resState.originalHeight * 2.54 / 300).toFixed(2);
      }
    };

    function updateResUnitLabels(unit) {
      document.getElementById('widthUnitSuffix').textContent = unit === 'percent' ? '%' : unit;
      document.getElementById('heightUnitSuffix').textContent = unit === 'percent' ? '%' : unit;
    }

    window.triggerResizingOperation = async function () {
      if (!resState.file) return;

      const progressContainer = document.getElementById('resProgress');
      const progressFill = document.getElementById('resProgressFill');
      const progressText = document.getElementById('resProgressText');
      progressContainer.hidden = false;

      const loader = simulateLoaderProgress(progressFill, progressText, 'Stretching lattice vectors: {n}%...', () => {
        progressContainer.hidden = true;
      });

      try {
        const inputW = parseFloat(widthInput.value) || 0;
        const inputH = parseFloat(heightInput.value) || 0;

        if (inputW <= 0 || inputH <= 0) {
          throw new Error('Sizing dimensions must be positive integers.');
        }

        // Convert current unit variables to exact pixel counts
        let targetW = Math.round(inputW);
        let targetH = Math.round(inputH);

        if (resState.unit === 'percent') {
          targetW = Math.round(resState.originalWidth * (inputW / 100));
          targetH = Math.round(resState.originalHeight * (inputH / 100));
        } else if (resState.unit === 'cm') {
          // Centimeters at 300 DPI: (cm / 2.54) * 300
          targetW = Math.round((inputW / 2.54) * 300);
          targetH = Math.round((inputH / 2.54) * 300);
        }

        targetW = Math.max(1, targetW);
        targetH = Math.max(1, targetH);

        const img = await loadImageElement(resState.file);
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;

        const ctx = canvas.getContext('2d');
        // Smooth image interpolation
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetW, targetH);

        // Keep format matches
        const originalType = resState.file.type || 'image/jpeg';
        const blob = await new Promise(resolve => canvas.toBlob(resolve, originalType, 0.92));

        loader.finish('Arranged sizing metrics perfectly!');

        // Update result displays
        document.getElementById('resResultOrigDesc').textContent = `${resState.originalWidth}x${resState.originalHeight} (${formatFileSize(resState.file.size)})`;
        document.getElementById('resResultNewDesc').textContent = `${targetW}x${targetH} (${formatFileSize(blob.size)})`;

        const saving = resState.file.size - blob.size;
        document.getElementById('resResultRatioDesc').textContent = saving > 0 ? `${formatFileSize(saving)} saved` : 'Format scaled lossless';

        const imgPreview = document.getElementById('resAfterPreview');
        const dlUrl = URL.createObjectURL(blob);
        imgPreview.src = dlUrl;

        const downloadBtn = document.getElementById('resDownloadBtn');
        downloadBtn.href = dlUrl;
        
        const ext = originalType.split('/')[1] || 'jpg';
        const prefix = document.getElementById('resFilenamePrefix').value.trim() || 'resized-imagecon';
        downloadBtn.download = `${prefix}-${Date.now()}.${ext}`;

        document.getElementById('resResultCard').hidden = false;

      } catch (err) {
        loader.abort();
        alert('Resizing Error: ' + err.message);
        progressContainer.hidden = true;
      }
    };

    window.resetResizingTool = function () {
      resState.file = null;
      fileInput.value = '';
      widthInput.value = '';
      heightInput.value = '';
      widthInput.disabled = true;
      heightInput.disabled = true;
      executeBtn.disabled = true;
      fileInfoPanel.style.display = 'none';
      document.getElementById('resResultCard').hidden = true;
      
      const uploadText = uploadZone.querySelector('.upload-text');
      const uploadSub = uploadZone.querySelector('.upload-subtext');
      if (uploadText) uploadText.innerHTML = 'Drag & drop your files here, or <span style="color: var(--primary); text-decoration: underline;">browse folders</span>';
      if (uploadSub) uploadSub.textContent = 'Supports PNG, JPG, JPEG, WebP, GIF, and HEIC camera assets';
    };
  }

  // ==========================================
  // MODULE 2: JPG TO PNG CONVERTER
  // ==========================================

  const jtpState = { file: null };

  function initJtpConverter() {
    const uploadZone = document.getElementById('jtpUploadZone');
    const fileInput = document.getElementById('jtpFileInput');
    const fileInfoPanel = document.getElementById('jtpFileInfoPanel');
    const renameSection = document.getElementById('jtpRenameSection');
    const executeBtn = document.getElementById('jtpExecuteBtn');

    if (!uploadZone || !fileInput) return;

    uploadZone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', async (e) => {
      if (e.target.files && e.target.files[0]) {
        const rawFile = e.target.files[0];
        try {
          const file = await convertHEICIfNeeded(rawFile);
          
          if (!file.type.startsWith('image/jpeg') && !file.type.startsWith('image/jpg')) {
            alert('Highly recommended to upload standard JPEG/JPG graphics. Continuing anyway.');
          }

          const img = await loadImageElement(file);
          jtpState.file = file;

          document.getElementById('jtpInfoName').textContent = rawFile.name;
          document.getElementById('jtpInfoSize').textContent = formatFileSize(rawFile.size);
          document.getElementById('jtpInfoDims').textContent = `${img.width} x ${img.height} px`;
          
          fileInfoPanel.style.display = 'block';
          renameSection.style.display = 'block';
          executeBtn.disabled = false;

          document.getElementById('jtpResultCard').hidden = true;

        } catch (err) {
          alert('Failed to parse: ' + err.message);
        }
      }
    });

    window.handleJtpDrop = function (e) {
      e.preventDefault();
      uploadZone.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        fileInput.files = e.dataTransfer.files;
        fileInput.dispatchEvent(new Event('change'));
      }
    };

    window.triggerJtpConversion = async function () {
      if (!jtpState.file) return;

      const progressContainer = document.getElementById('jtpProgress');
      const progressFill = document.getElementById('jtpProgressFill');
      const progressText = document.getElementById('jtpProgressText');
      
      progressContainer.hidden = false;
      const loader = simulateLoaderProgress(progressFill, progressText, 'Redrawing JPG pixels in Alpha DEFLATE layer: {n}%...', () => {
        progressContainer.hidden = true;
      });

      try {
        const img = await loadImageElement(jtpState.file);
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        loader.finish('Lossless png file compiled successfully.');

        document.getElementById('jtpResultOrigDesc').textContent = `${img.width}x${img.height} JPG (${formatFileSize(jtpState.file.size)})`;
        document.getElementById('jtpResultNewDesc').textContent = `${img.width}x${img.height} PNG (${formatFileSize(blob.size)})`;

        const imgPreview = document.getElementById('jtpAfterPreview');
        const dlUrl = URL.createObjectURL(blob);
        imgPreview.src = dlUrl;

        const downloadBtn = document.getElementById('jtpDownloadBtn');
        downloadBtn.href = dlUrl;
        
        const customPrefix = document.getElementById('jtpFilenamePrefix').value.trim() || 'converted-png';
        downloadBtn.download = `${customPrefix}-${Date.now()}.png`;

        document.getElementById('jtpResultCard').hidden = false;

      } catch (err) {
        loader.abort();
        alert('Conversion failed: ' + err.message);
        progressContainer.hidden = true;
      }
    };

    window.resetJtpTool = function () {
      jtpState.file = null;
      fileInput.value = '';
      executeBtn.disabled = true;
      fileInfoPanel.style.display = 'none';
      renameSection.style.display = 'none';
      document.getElementById('jtpResultCard').hidden = true;

      const uploadText = uploadZone.querySelector('.upload-text');
      const uploadSub = uploadZone.querySelector('.upload-subtext');
      if (uploadText) uploadText.innerHTML = 'Drag your JPG file here, or <span style="color: var(--primary); text-decoration: underline;">click to browse</span>';
      if (uploadSub) uploadSub.textContent = 'Specifically optimized for JPG, JPE, or JPEG files';
    };
  }

  // ==========================================
  // MODULE 3: PNG TO JPG CONVERTER
  // ==========================================

  const ptjState = {
    file: null,
    quality: 85,
    fillColor: '#FFFFFF'
  };

  function initPtjConverter() {
    const uploadZone = document.getElementById('ptjUploadZone');
    const fileInput = document.getElementById('ptjFileInput');
    const fileInfoPanel = document.getElementById('ptjFileInfoPanel');
    const executeBtn = document.getElementById('ptjExecuteBtn');
    const colorPicker = document.getElementById('ptjFillColor');

    if (!uploadZone || !fileInput) return;

    uploadZone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', async (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        try {
          if (!file.type.startsWith('image/png')) {
            alert('Recommended to upload 32-bit transparent PNG images. Continuous flattening anyway.');
          }

          const img = await loadImageElement(file);
          ptjState.file = file;

          document.getElementById('ptjInfoName').textContent = file.name;
          document.getElementById('ptjInfoSize').textContent = formatFileSize(file.size);
          document.getElementById('ptjInfoDims').textContent = `${img.width} x ${img.height} px`;

          fileInfoPanel.style.display = 'block';
          executeBtn.disabled = false;

          document.getElementById('ptjResultCard').hidden = true;

        } catch (err) {
          alert('Failed to read PNG file: ' + err.message);
        }
      }
    });

    colorPicker.addEventListener('input', (e) => {
      ptjState.fillColor = e.target.value;
      document.getElementById('ptjFillText').textContent = e.target.value.toUpperCase();
    });

    window.updatePtjQualityLabel = function (val) {
      ptjState.quality = parseInt(val, 10);
      document.getElementById('ptjQualityLabel').textContent = `${val}%`;
    };

    window.setPtjFillColor = function (hex) {
      ptjState.fillColor = hex;
      colorPicker.value = hex;
      document.getElementById('ptjFillText').textContent = hex.toUpperCase();
    };

    window.handlePtjDrop = function (e) {
      e.preventDefault();
      uploadZone.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        fileInput.files = e.dataTransfer.files;
        fileInput.dispatchEvent(new Event('change'));
      }
    };

    window.triggerPtjFlattening = async function () {
      if (!ptjState.file) return;

      const progressContainer = document.getElementById('ptjProgress');
      const progressFill = document.getElementById('ptjProgressFill');
      const progressText = document.getElementById('ptjProgressText');

      progressContainer.hidden = false;
      const loader = simulateLoaderProgress(progressFill, progressText, 'Removing transparent alphas and blitting solid backdrop: {n}%...', () => {
        progressContainer.hidden = true;
      });

      try {
        const img = await loadImageElement(ptjState.file);
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext('2d');
        // Fill canvas with solid background color first, since JPG doesn't support alpha transparency
        ctx.fillStyle = ptjState.fillColor || '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // Draw PNG on top
        ctx.drawImage(img, 0, 0);

        const qualityFactor = ptjState.quality / 100;
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', qualityFactor));
        loader.finish('Color arrays flattened successfully!');

        document.getElementById('ptjResultOrigDesc').textContent = `${img.width}x${img.height} PNG (${formatFileSize(ptjState.file.size)})`;
        document.getElementById('ptjResultNewDesc').textContent = `${img.width}x${img.height} JPG (${formatFileSize(blob.size)})`;

        const savings = ptjState.file.size - blob.size;
        const savingsText = savings > 0 
          ? `${formatFileSize(savings)} (${((savings / ptjState.file.size) * 100).toFixed(0)}% reduction)`
          : 'Flattened (higher density JPG output)';
        document.getElementById('ptjResultRatioDesc').textContent = savingsText;

        const imgPreview = document.getElementById('ptjAfterPreview');
        const dlUrl = URL.createObjectURL(blob);
        imgPreview.src = dlUrl;

        // Visual frame syncs to target color pick to let user confirm transparency replaced correctly
        document.getElementById('compiledJpgFrame').style.backgroundColor = ptjState.fillColor;

        const downloadBtn = document.getElementById('ptjDownloadBtn');
        downloadBtn.href = dlUrl;
        
        const customPrefix = document.getElementById('ptjFilenamePrefix').value.trim() || 'flattened-imagecon';
        downloadBtn.download = `${customPrefix}-${Date.now()}.jpg`;

        document.getElementById('ptjResultCard').hidden = false;

      } catch (err) {
        loader.abort();
        alert('PNG flattening failed: ' + err.message);
        progressContainer.hidden = true;
      }
    };

    window.resetPtjTool = function () {
      ptjState.file = null;
      fileInput.value = '';
      executeBtn.disabled = true;
      fileInfoPanel.style.display = 'none';
      document.getElementById('ptjResultCard').hidden = true;

      const uploadText = uploadZone.querySelector('.upload-text');
      const uploadSub = uploadZone.querySelector('.upload-subtext');
      if (uploadText) uploadText.innerHTML = 'Drag & drop your PNG image, or <span style="color: var(--primary); text-decoration: underline;">browse locally</span>';
      if (uploadSub) uploadSub.textContent = 'Ideal for high contrast screenshots, logos, transparency grids';
    };
  }

  // ==========================================
  // MODULE 4: WEBP CONVERTER SYSTEM
  // ==========================================

  const webpState = {
    file: null,
    quality: 80
  };

  function initWebpConverter() {
    const uploadZone = document.getElementById('webpUploadZone');
    const fileInput = document.getElementById('webpFileInput');
    const fileInfoPanel = document.getElementById('webpFileInfoPanel');
    const executeBtn = document.getElementById('webpExecuteBtn');

    if (!uploadZone || !fileInput) return;

    uploadZone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', async (e) => {
      if (e.target.files && e.target.files[0]) {
        const rawFile = e.target.files[0];
        try {
          const file = await convertHEICIfNeeded(rawFile);
          const img = await loadImageElement(file);
          
          webpState.file = file;

          document.getElementById('webpInfoName').textContent = rawFile.name;
          document.getElementById('webpInfoSize').textContent = formatFileSize(rawFile.size);
          document.getElementById('webpInfoDims').textContent = `${img.width} x ${img.height} px`;

          fileInfoPanel.style.display = 'block';
          executeBtn.disabled = false;

          document.getElementById('webpResultCard').hidden = true;

        } catch (err) {
          alert('Failed to parse: ' + err.message);
        }
      }
    });

    window.updateWebpQualityLabel = function (val) {
      webpState.quality = parseInt(val, 10);
      document.getElementById('webpQualityLabel').textContent = `${val}%`;
    };

    window.handleWebpDrop = function (e) {
      e.preventDefault();
      uploadZone.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        fileInput.files = e.dataTransfer.files;
        fileInput.dispatchEvent(new Event('change'));
      }
    };

    window.triggerWebpConversion = async function () {
      if (!webpState.file) return;

      const progressContainer = document.getElementById('webpProgress');
      const progressFill = document.getElementById('webpProgressFill');
      const progressText = document.getElementById('webpProgressText');

      progressContainer.hidden = false;
      const loader = simulateLoaderProgress(progressFill, progressText, 'Generating WebP predictive arrays: {n}%...', () => {
        progressContainer.hidden = true;
      });

      try {
        const img = await loadImageElement(webpState.file);
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        const qualityFactor = webpState.quality / 100;
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', qualityFactor));
        
        loader.finish('Google WebP encoding compiled successfully.');

        document.getElementById('webpResultOrigDesc').textContent = `${img.width}x${img.height} (${formatFileSize(webpState.file.size)})`;
        document.getElementById('webpResultNewDesc').textContent = `${img.width}x${img.height} WebP (${formatFileSize(blob.size)})`;

        const savings = webpState.file.size - blob.size;
        const percentage = ((savings / webpState.file.size) * 100).toFixed(0);
        document.getElementById('webpResultRatioDesc').textContent = savings > 0 
          ? `${formatFileSize(savings)} (${percentage}% reduction)` 
          : 'Already fully optimized';

        const imgPreview = document.getElementById('webpAfterPreview');
        const dlUrl = URL.createObjectURL(blob);
        imgPreview.src = dlUrl;

        const downloadBtn = document.getElementById('webpDownloadBtn');
        downloadBtn.href = dlUrl;
        
        const customPrefix = document.getElementById('webpFilenamePrefix').value.trim() || 'compiled-imagecon';
        downloadBtn.download = `${customPrefix}-${Date.now()}.webp`;

        document.getElementById('webpResultCard').hidden = false;

      } catch (err) {
        loader.abort();
        alert('WebP conversion failed. Make sure your browser fully supports modern canvas encoding: ' + err.message);
        progressContainer.hidden = true;
      }
    };

    window.resetWebpTool = function () {
      webpState.file = null;
      fileInput.value = '';
      executeBtn.disabled = true;
      fileInfoPanel.style.display = 'none';
      document.getElementById('webpResultCard').hidden = true;

      const uploadText = uploadZone.querySelector('.upload-text');
      const uploadSub = uploadZone.querySelector('.upload-subtext');
      if (uploadText) uploadText.innerHTML = 'Drag any image here, or <span style="color: var(--primary); text-decoration: underline;">click to browse</span>';
      if (uploadSub) uploadSub.textContent = 'Supports PNG, JPG, JPEG, static GIF, and Apple camera HEIC files';
    };
  }

  // ==========================================
  // MODULE 5: BACKGROUND REMOVER SYSTEM
  // ==========================================

  const rmbgState = {
    file: null,
    tolerance: 18,
    mode: 'auto', // 'auto' (corner detection) | 'manual' (pick color)
    manualColor: { r: 255, g: 255, b: 255 }
  };

  function initBackgroundRemover() {
    const uploadZone = document.getElementById('rmbgUploadZone');
    const fileInput = document.getElementById('rmbgFileInput');
    const fileInfoPanel = document.getElementById('rmbgFileInfoPanel');
    const executeBtn = document.getElementById('rmbgExecuteBtn');
    const manualColorPicker = document.getElementById('rmbgTargetColor');

    if (!uploadZone || !fileInput) return;

    uploadZone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', async (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        try {
          const img = await loadImageElement(file);
          rmbgState.file = file;

          document.getElementById('rmbgInfoName').textContent = file.name;
          document.getElementById('rmbgInfoSize').textContent = formatFileSize(file.size);
          document.getElementById('rmbgInfoDims').textContent = `${img.width} x ${img.height} px`;

          fileInfoPanel.style.display = 'block';
          executeBtn.disabled = false;

          document.getElementById('rmbgResultCard').hidden = true;

        } catch (err) {
          alert('Failed to load image file: ' + err.message);
        }
      }
    });

    window.updateRmbgToleranceLabel = function (val) {
      rmbgState.tolerance = parseInt(val, 10);
      document.getElementById('rmbgToleranceLabel').textContent = `${val}%`;
    };

    window.switchRmbgMode = function (mode) {
      rmbgState.mode = mode;
      
      const btnAuto = document.getElementById('rmbgModeAuto');
      const btnManual = document.getElementById('rmbgModeManual');
      const pickerWrapper = document.getElementById('rmbgColorPickerWrapper');

      if (mode === 'auto') {
        btnAuto.classList.add('active');
        btnManual.classList.remove('active');
        pickerWrapper.style.display = 'none';
      } else {
        btnManual.classList.add('active');
        btnAuto.classList.remove('active');
        pickerWrapper.style.display = 'flex';
      }
    };

    manualColorPicker.addEventListener('input', (e) => {
      const hex = e.target.value;
      document.getElementById('rmbgColorText').textContent = hex.toUpperCase();
      
      // Parse HEX to RGB vector
      const r = parseInt(hex.substring(1, 3), 16);
      const g = parseInt(hex.substring(3, 5), 16);
      const b = parseInt(hex.substring(5, 7), 16);
      rmbgState.manualColor = { r, g, b };
    });

    window.handleRmbgDrop = function (e) {
      e.preventDefault();
      uploadZone.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        fileInput.files = e.dataTransfer.files;
        fileInput.dispatchEvent(new Event('change'));
      }
    };

    window.triggerRmbgRemoval = async function () {
      if (!rmbgState.file) return;

      const progressContainer = document.getElementById('rmbgProgress');
      const progressFill = document.getElementById('rmbgProgressFill');
      const progressText = document.getElementById('rmbgProgressText');

      progressContainer.hidden = false;
      const loader = simulateLoaderProgress(progressFill, progressText, 'Scanning edge contrast vectors: {n}%...', () => {
        progressContainer.hidden = true;
      });

      try {
        const img = await loadImageElement(rmbgState.file);
        const canvas = document.createElement('canvas');
        
        // Safety bound constraints to avoid huge heap loops during deep pixel array reads (e.g. on 8K assets)
        let w = img.width;
        let h = img.height;
        const maxThreshold = 2500;
        if (w > maxThreshold || h > maxThreshold) {
          const factor = maxThreshold / Math.max(w, h);
          w = Math.round(w * factor);
          h = Math.round(h * factor);
        }

        canvas.width = w;
        canvas.height = h;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);

        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        // Identify target backdrop background color channel
        let targetR = 255;
        let targetG = 255;
        let targetB = 255;

        if (rmbgState.mode === 'auto') {
          // Auto corner sampling average check
          // Samples (0,0), (w-1, 0), (0, h-1), (w-1, h-1)
          const c1 = 0;
          const c2 = (w - 1) * 4;
          const c3 = (h - 1) * w * 4;
          const c4 = ((h - 1) * w + (w - 1)) * 4;

          targetR = Math.round((data[c1] + data[c2] + data[c3] + data[c4]) / 4);
          targetG = Math.round((data[c1+1] + data[c2+1] + data[c3+1] + data[c4+1]) / 4);
          targetB = Math.round((data[c1+2] + data[c2+2] + data[c3+2] + data[c4+2]) / 4);
        } else {
          targetR = rmbgState.manualColor.r;
          targetG = rmbgState.manualColor.g;
          targetB = rmbgState.manualColor.b;
        }

        // Maximum Euclidean Color Distance is sqrt(255^2 + 255^2 + 255^2) ≈ 441.67
        // We calibrate distance limit directly relative to user chosen tolerance slider
        const distanceLimit = (rmbgState.tolerance / 100) * 442;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];

          if (a === 0) continue;

          // Euclidean distance between selected pixel state and target backdrop
          const euclideanDistance = Math.sqrt(
            (r - targetR) * (r - targetR) +
            (g - targetG) * (g - targetG) +
            (b - targetB) * (b - targetB)
          );

          if (euclideanDistance <= distanceLimit) {
            // Re-assign raw Alpha coordinate to 0 (fully transparent)
            data[i + 3] = 0;
          }
        }

        // Write pixels back onto canvas
        ctx.putImageData(imgData, 0, 0);

        // Always export background eraser cuts to transparent-ready loss-immune PNG container
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        
        loader.finish('Erased background pixels and matched margins!');

        // Update previews
        document.getElementById('rmbgBeforePreview').src = URL.createObjectURL(rmbgState.file);
        
        const dlUrl = URL.createObjectURL(blob);
        document.getElementById('rmbgAfterPreview').src = dlUrl;

        const downloadBtn = document.getElementById('rmbgDownloadBtn');
        downloadBtn.href = dlUrl;
        
        const baseName = rmbgState.file.name.substring(0, rmbgState.file.name.lastIndexOf('.')) || 'image';
        downloadBtn.download = `transparent-${baseName}.png`;

        document.getElementById('rmbgResultCard').hidden = false;

      } catch (err) {
        loader.abort();
        alert('Erase operation error: ' + err.message);
        progressContainer.hidden = true;
      }
    };

    window.resetRmbgTool = function () {
      rmbgState.file = null;
      fileInput.value = '';
      executeBtn.disabled = true;
      fileInfoPanel.style.display = 'none';
      document.getElementById('rmbgResultCard').hidden = true;

      const uploadText = uploadZone.querySelector('.upload-text');
      const uploadSub = uploadZone.querySelector('.upload-subtext');
      if (uploadText) uploadText.innerHTML = 'Drag an image here, or <span style="color: var(--primary); text-decoration: underline;">click folders to upload</span>';
      if (uploadSub) uploadSub.textContent = 'Optimized for high-contrast subject boundaries or solid layouts';
    };
  }

  // ==========================================
  // MODULE 6: HEIC TO JPG CONVERTER SYSTEM
  // ==========================================

  const heicState = {
    file: null,
    quality: 85
  };

  function initHeicToJpg() {
    const uploadZone = document.getElementById('heicUploadZone');
    const fileInput = document.getElementById('heicFileInput');
    const fileInfoPanel = document.getElementById('heicFileInfoPanel');
    const executeBtn = document.getElementById('heicExecuteBtn');

    if (!uploadZone || !fileInput) return;

    uploadZone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', async (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        heicState.file = file;

        document.getElementById('heicInfoName').textContent = file.name;
        document.getElementById('heicInfoSize').textContent = formatFileSize(file.size);
        fileInfoPanel.style.display = 'block';
        executeBtn.disabled = false;
        document.getElementById('heicResultCard').hidden = true;
      }
    });

    window.updateHeicQualityLabel = function (val) {
      heicState.quality = parseInt(val, 10);
      document.getElementById('heicQualityLabel').textContent = `${val}%`;
    };

    window.handleHeicDrop = function (e) {
      e.preventDefault();
      uploadZone.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        fileInput.files = e.dataTransfer.files;
        fileInput.dispatchEvent(new Event('change'));
      }
    };

    window.triggerHeicConversion = async function () {
      if (!heicState.file) return;

      const progressContainer = document.getElementById('heicProgress');
      const progressFill = document.getElementById('heicProgressFill');
      const progressText = document.getElementById('heicProgressText');

      progressContainer.hidden = false;
      const loader = simulateLoaderProgress(progressFill, progressText, 'Converting iOS HEIC container: {n}%...', () => {
        progressContainer.hidden = true;
      });

      try {
        const converted = await convertHEICIfNeeded(heicState.file);
        const img = await loadImageElement(converted);

        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        const q = heicState.quality / 100;
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', q));

        loader.finish('HEIC successfully decoded and mapped to JPEG!');

        document.getElementById('heicResultOrigDesc').textContent = `${formatFileSize(heicState.file.size)} (HEIC)`;
        document.getElementById('heicResultNewDesc').textContent = `${img.width}x${img.height} (${formatFileSize(blob.size)})`;
        
        const saving = heicState.file.size - blob.size;
        document.getElementById('heicResultRatioDesc').textContent = saving > 0 ? `${formatFileSize(saving)} smaller` : 'Transcoded Lossless';

        const dlUrl = URL.createObjectURL(blob);
        document.getElementById('heicAfterPreview').src = dlUrl;

        const downloadBtn = document.getElementById('heicDownloadBtn');
        downloadBtn.href = dlUrl;
        const prefix = document.getElementById('heicFilenamePrefix').value.trim() || 'heic-to-jpg';
        downloadBtn.download = `${prefix}-${Date.now()}.jpg`;

        document.getElementById('heicResultCard').hidden = false;

      } catch (err) {
        loader.abort();
        alert('HEIC Conversion error: ' + err.message);
        progressContainer.hidden = true;
      }
    };

    window.resetHeicTool = function () {
      heicState.file = null;
      fileInput.value = '';
      executeBtn.disabled = true;
      fileInfoPanel.style.display = 'none';
      document.getElementById('heicResultCard').hidden = true;
    };
  }

  // ==========================================
  // MODULE 7: IMAGE CROPPER SYSTEM
  // ==========================================

  const cropState = {
    file: null,
    imageElement: null,
    ratio: 'free', // 'free' | '1:1' | '4:3' | '16:9' | '2:3' | '9:16'
    box: { x: 15, y: 15, w: 70, h: 70 }, // PERCENTAGES (0 to 100) of viewport
    activeDrag: null, // null | 'move' | 'tl' | 'tr' | 'bl' | 'br'
    startPos: { x: 0, y: 0 },
    startBox: { x: 0, y: 0, w: 0, h: 0 }
  };

  function initImageCropper() {
    const uploadZone = document.getElementById('cropUploadZone');
    const fileInput = document.getElementById('cropFileInput');
    const editorContainer = document.getElementById('cropEditorContainer');
    const aperture = document.getElementById('cropAperture');
    const viewport = document.getElementById('cropViewport');
    const sandboxImg = document.getElementById('cropSandboxImage');

    if (!uploadZone || !fileInput) return;

    uploadZone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', async (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        try {
          const img = await loadImageElement(file);
          cropState.file = file;
          cropState.imageElement = img;

          sandboxImg.src = img.src;
          editorContainer.style.display = 'block';
          uploadZone.style.display = 'none';
          document.getElementById('cropResultCard').hidden = true;

          // Align initial box
          cropState.box = { x: 15, y: 15, w: 70, h: 70 };
          updateCropBoxUI();

        } catch (err) {
          alert('Failed to load image: ' + err.message);
        }
      }
    });

    window.handleCropDrop = function (e) {
      e.preventDefault();
      uploadZone.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        fileInput.files = e.dataTransfer.files;
        fileInput.dispatchEvent(new Event('change'));
      }
    };

    function updateCropBoxUI() {
      if (!aperture) return;
      aperture.style.left = cropState.box.x + '%';
      aperture.style.top = cropState.box.y + '%';
      aperture.style.width = cropState.box.w + '%';
      aperture.style.height = cropState.box.h + '%';

      if (cropState.imageElement) {
        const rawW = cropState.imageElement.width;
        const rawH = cropState.imageElement.height;
        const selW = Math.round(rawW * (cropState.box.w / 100));
        const selH = Math.round(rawH * (cropState.box.h / 100));
        document.getElementById('cropSelectedW').textContent = selW + 'px';
        document.getElementById('cropSelectedH').textContent = selH + 'px';
      }
    }

    // Draggable Logic
    if (aperture && viewport) {
      aperture.addEventListener('mousedown', startDragging);
      aperture.addEventListener('touchstart', startDragging, { passive: false });

      const handles = aperture.querySelectorAll('.crop-handle');
      handles.forEach(handle => {
        handle.addEventListener('mousedown', (e) => {
          e.stopPropagation();
          startDragging(e, handle.getAttribute('data-handle'));
        });
        handle.addEventListener('touchstart', (e) => {
          e.stopPropagation();
          startDragging(e, handle.getAttribute('data-handle'));
        }, { passive: false });
      });

      function startDragging(e, handleType = 'move') {
        e.preventDefault();
        const clientX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.startsWith('touch') ? e.touches[0].clientY : e.clientY;

        cropState.activeDrag = handleType;
        cropState.startPos = { x: clientX, y: clientY };
        cropState.startBox = { ...cropState.box };

        document.addEventListener('mousemove', dragMove);
        document.addEventListener('touchmove', dragMove, { passive: false });
        document.addEventListener('mouseup', endDragging);
        document.addEventListener('touchend', endDragging);
      }

      function dragMove(e) {
        if (!cropState.activeDrag) return;
        e.preventDefault();

        const clientX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.startsWith('touch') ? e.touches[0].clientY : e.clientY;

        const bounds = viewport.getBoundingClientRect();
        const deltaX = ((clientX - cropState.startPos.x) / bounds.width) * 100;
        const deltaY = ((clientY - cropState.startPos.y) / bounds.height) * 100;

        let { x, y, w, h } = cropState.startBox;

        if (cropState.activeDrag === 'move') {
          x += deltaX;
          y += deltaY;

          if (x < 0) x = 0;
          if (y < 0) y = 0;
          if (x + w > 100) x = 100 - w;
          if (y + h > 100) y = 100 - h;
        } else {
          if (cropState.activeDrag === 'br') {
            w = Math.max(10, w + deltaX);
            h = Math.max(10, h + deltaY);
          } else if (cropState.activeDrag === 'bl') {
            const oldR = x + w;
            x = Math.max(0, Math.min(oldR - 10, x + deltaX));
            w = oldR - x;
            h = Math.max(10, h + deltaY);
          } else if (cropState.activeDrag === 'tr') {
            const oldB = y + h;
            w = Math.max(10, w + deltaX);
            y = Math.max(0, Math.min(oldB - 10, y + deltaY));
            h = oldB - y;
          } else if (cropState.activeDrag === 'tl') {
            const oldR = x + w;
            const oldB = y + h;
            x = Math.max(0, Math.min(oldR - 10, x + deltaX));
            w = oldR - x;
            y = Math.max(0, Math.min(oldB - 10, y + deltaY));
            h = oldB - y;
          }

          if (cropState.ratio !== 'free') {
            const ratioParts = cropState.ratio.split(':');
            const targetRatio = parseInt(ratioParts[0], 10) / parseInt(ratioParts[1], 10);
            const viewportRatio = bounds.width / bounds.height;
            h = w / (viewportRatio * targetRatio);
          }

          if (x + w > 100) w = 100 - x;
          if (y + h > 100) h = 100 - y;
        }

        cropState.box = { x, y, w, h };
        updateCropBoxUI();
      }

      function endDragging() {
        cropState.activeDrag = null;
        document.removeEventListener('mousemove', dragMove);
        document.removeEventListener('touchmove', dragMove);
        document.removeEventListener('mouseup', endDragging);
        document.removeEventListener('touchend', endDragging);
      }
    }

    window.switchCropRatio = function (ratioSpec, btn) {
      cropState.ratio = ratioSpec;
      if (btn) {
        const btns = btn.closest('.aspect-presets').querySelectorAll('.preset-btn');
        btns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      }

      if (ratioSpec !== 'free') {
        const bounds = viewport.getBoundingClientRect();
        const ratioParts = ratioSpec.split(':');
        const targetRatio = parseInt(ratioParts[0], 10) / parseInt(ratioParts[1], 10);
        
        let w = 50;
        let h = w / ((bounds.width / bounds.height) * targetRatio);

        if (h > 80) {
          h = 50;
          w = h * ((bounds.width / bounds.height) * targetRatio);
        }

        cropState.box = {
          x: (100 - w) / 2,
          y: (100 - h) / 2,
          w: w,
          h: h
        };
      }
      updateCropBoxUI();
    };

    window.triggerImageCropping = async function () {
      if (!cropState.file || !cropState.imageElement) return;

      try {
        const img = cropState.imageElement;
        const cropX = Math.round(img.width * (cropState.box.x / 100));
        const cropY = Math.round(img.height * (cropState.box.y / 100));
        const cropW = Math.round(img.width * (cropState.box.w / 100));
        const cropH = Math.round(img.height * (cropState.box.h / 100));

        const canvas = document.createElement('canvas');
        canvas.width = cropW;
        canvas.height = cropH;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

        const originalType = cropState.file.type || 'image/jpeg';
        const blob = await new Promise(resolve => canvas.toBlob(resolve, originalType, 0.95));

        document.getElementById('cropResultOrigDesc').textContent = `${img.width}x${img.height} (${formatFileSize(cropState.file.size)})`;
        document.getElementById('cropResultNewDesc').textContent = `${cropW}x${cropH} (${formatFileSize(blob.size)})`;
        
        const saving = cropState.file.size - blob.size;
        document.getElementById('cropResultRatioDesc').textContent = saving > 0 ? `${formatFileSize(saving)} saved` : 'Extracted';

        const dlUrl = URL.createObjectURL(blob);
        document.getElementById('cropAfterPreview').src = dlUrl;

        const downloadBtn = document.getElementById('cropDownloadBtn');
        downloadBtn.href = dlUrl;

        const ext = originalType.split('/')[1] || 'jpg';
        const prefix = document.getElementById('cropFilenamePrefix').value.trim() || 'crop-imagecon';
        downloadBtn.download = `${prefix}-${Date.now()}.${ext}`;

        document.getElementById('cropResultCard').hidden = false;
        document.getElementById('cropResultCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      } catch (err) {
        alert('Cropping error: ' + err.message);
      }
    };

    window.resetCropTool = function () {
      cropState.file = null;
      cropState.imageElement = null;
      fileInput.value = '';
      editorContainer.style.display = 'none';
      uploadZone.style.display = 'flex';
      document.getElementById('cropResultCard').hidden = true;
    };
  }

  // ==========================================
  // MODULE 8: IMAGE ROTATOR SYSTEM
  // ==========================================

  const rotState = {
    file: null,
    imageElement: null,
    degrees: 0
  };

  function initImageRotator() {
    const uploadZone = document.getElementById('rotUploadZone');
    const fileInput = document.getElementById('rotFileInput');
    const editorContainer = document.getElementById('rotEditorContainer');
    const sandboxImg = document.getElementById('rotSandboxImage');
    const slider = document.getElementById('rotAngleSlider');

    if (!uploadZone || !fileInput) return;

    uploadZone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', async (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        try {
          const img = await loadImageElement(file);
          rotState.file = file;
          rotState.imageElement = img;

          sandboxImg.src = img.src;
          editorContainer.style.display = 'block';
          uploadZone.style.display = 'none';
          document.getElementById('rotResultCard').hidden = true;

          rotState.degrees = 0;
          if (slider) slider.value = 0;
          updateRotationUI();

        } catch (err) {
          alert('Failed to load image: ' + err.message);
        }
      }
    });

    window.handleRotDrop = function (e) {
      e.preventDefault();
      uploadZone.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        fileInput.files = e.dataTransfer.files;
        fileInput.dispatchEvent(new Event('change'));
      }
    };

    window.rotateFixedDegrees = function (deg) {
      rotState.degrees = (rotState.degrees + deg) % 360;
      if (slider) slider.value = rotState.degrees;
      updateRotationUI();
    };

    window.updateRotAngleLabel = function (val) {
      rotState.degrees = parseInt(val, 10);
      document.getElementById('rotAngleLabel').textContent = `${val}°`;
      updateRotationUI();
    };

    window.resetRotationDegree = function () {
      rotState.degrees = 0;
      if (slider) slider.value = 0;
      updateRotationUI();
    };

    function updateRotationUI() {
      if (sandboxImg) {
        sandboxImg.style.transform = `rotate(${rotState.degrees}deg)`;
      }
      document.getElementById('rotAngleLabel').textContent = `${rotState.degrees}°`;
    }

    window.triggerImageRotation = async function () {
      if (!rotState.file || !rotState.imageElement) return;

      try {
        const img = rotState.imageElement;
        const deg = rotState.degrees;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        const radians = (deg * Math.PI) / 180;
        const sin = Math.abs(Math.sin(radians));
        const cos = Math.abs(Math.cos(radians));

        const targetW = Math.round(img.width * cos + img.height * sin);
        const targetH = Math.round(img.width * sin + img.height * cos);

        canvas.width = targetW;
        canvas.height = targetH;

        ctx.translate(targetW / 2, targetH / 2);
        ctx.rotate(radians);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);

        const originalType = rotState.file.type || 'image/jpeg';
        const blob = await new Promise(resolve => canvas.toBlob(resolve, originalType, 0.95));

        document.getElementById('rotResultOrigDesc').textContent = `${img.width}x${img.height} (${formatFileSize(rotState.file.size)})`;
        document.getElementById('rotResultNewDesc').textContent = `${targetW}x${targetH} (${formatFileSize(blob.size)})`;
        
        const saving = rotState.file.size - blob.size;
        document.getElementById('rotResultRatioDesc').textContent = saving > 0 ? `${formatFileSize(saving)} reduced` : 'Corrected';

        const dlUrl = URL.createObjectURL(blob);
        document.getElementById('rotAfterPreview').src = dlUrl;

        const downloadBtn = document.getElementById('rotDownloadBtn');
        downloadBtn.href = dlUrl;
        
        const ext = originalType.split('/')[1] || 'jpg';
        const prefix = document.getElementById('rotFilenamePrefix').value.trim() || 'rotated-imagecon';
        downloadBtn.download = `${prefix}-${Date.now()}.${ext}`;

        document.getElementById('rotResultCard').hidden = false;
        document.getElementById('rotResultCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      } catch (err) {
        alert('Rotation Drawing Failed: ' + err.message);
      }
    };

    window.resetRotTool = function () {
      rotState.file = null;
      rotState.imageElement = null;
      fileInput.value = '';
      editorContainer.style.display = 'none';
      uploadZone.style.display = 'flex';
      document.getElementById('rotResultCard').hidden = true;
    };
  }

  // ==========================================
  // MODULE 9: IMAGE FLIPPER SYSTEM
  // ==========================================

  const flipState = {
    file: null,
    imageElement: null,
    h: false,
    v: false
  };

  function initImageFlipper() {
    const uploadZone = document.getElementById('flipUploadZone');
    const fileInput = document.getElementById('flipFileInput');
    const editorContainer = document.getElementById('flipEditorContainer');
    const sandboxImg = document.getElementById('flipSandboxImage');

    if (!uploadZone || !fileInput) return;

    uploadZone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', async (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        try {
          const img = await loadImageElement(file);
          flipState.file = file;
          flipState.imageElement = img;

          sandboxImg.src = img.src;
          editorContainer.style.display = 'block';
          uploadZone.style.display = 'none';
          document.getElementById('flipResultCard').hidden = true;

          flipState.h = false;
          flipState.v = false;
          updateFlipUI();

        } catch (err) {
          alert('Failed to load image: ' + err.message);
        }
      }
    });

    window.handleFlipDrop = function (e) {
      e.preventDefault();
      uploadZone.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        fileInput.files = e.dataTransfer.files;
        fileInput.dispatchEvent(new Event('change'));
      }
    };

    window.toggleFlipHorizontal = function () {
      flipState.h = !flipState.h;
      const btn = document.getElementById('flipHorizontalBtn');
      if (btn) btn.classList.toggle('active', flipState.h);
      updateFlipUI();
    };

    window.toggleFlipVertical = function () {
      flipState.v = !flipState.v;
      const btn = document.getElementById('flipVerticalBtn');
      if (btn) btn.classList.toggle('active', flipState.v);
      updateFlipUI();
    };

    function updateFlipUI() {
      if (sandboxImg) {
        const scaleH = flipState.h ? -1 : 1;
        const scaleV = flipState.v ? -1 : 1;
        sandboxImg.style.transform = `scale(${scaleH}, ${scaleV})`;
      }
    }

    window.triggerImageFlipping = async function () {
      if (!flipState.file || !flipState.imageElement) return;

      try {
        const img = flipState.imageElement;
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext('2d');
        const scaleH = flipState.h ? -1 : 1;
        const scaleV = flipState.v ? -1 : 1;

        ctx.translate(scaleH === -1 ? img.width : 0, scaleV === -1 ? img.height : 0);
        ctx.scale(scaleH, scaleV);
        ctx.drawImage(img, 0, 0);

        const originalType = flipState.file.type || 'image/jpeg';
        const blob = await new Promise(resolve => canvas.toBlob(resolve, originalType, 0.95));

        document.getElementById('flipResultOrigDesc').textContent = `${img.width}x${img.height} (${formatFileSize(flipState.file.size)})`;
        document.getElementById('flipResultNewDesc').textContent = `${img.width}x${img.height} (${formatFileSize(blob.size)})`;
        
        const saving = flipState.file.size - blob.size;
        document.getElementById('flipResultRatioDesc').textContent = saving > 0 ? `${formatFileSize(saving)} saved` : 'Mirrored Lossless';

        const dlUrl = URL.createObjectURL(blob);
        document.getElementById('flipAfterPreview').src = dlUrl;

        const downloadBtn = document.getElementById('flipDownloadBtn');
        downloadBtn.href = dlUrl;
        
        const ext = originalType.split('/')[1] || 'jpg';
        const prefix = document.getElementById('flipFilenamePrefix').value.trim() || 'mirrored-imagecon';
        downloadBtn.download = `${prefix}-${Date.now()}.${ext}`;

        document.getElementById('flipResultCard').hidden = false;
        document.getElementById('flipResultCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      } catch (err) {
        alert('Mirror compilation failed: ' + err.message);
      }
    };

    window.resetFlipTool = function () {
      flipState.file = null;
      flipState.imageElement = null;
      fileInput.value = '';
      editorContainer.style.display = 'none';
      uploadZone.style.display = 'flex';
      document.getElementById('flipResultCard').hidden = true;
      document.getElementById('flipHorizontalBtn')?.classList.remove('active');
      document.getElementById('flipVerticalBtn')?.classList.remove('active');
    };
  }

  // ==========================================
  // MODULE 10: BRIGHTNESS EDITOR SYSTEM
  // ==========================================

  const brightState = {
    file: null,
    imageElement: null,
    bias: 0
  };

  function initBrightnessAdjuster() {
    const uploadZone = document.getElementById('brightUploadZone');
    const fileInput = document.getElementById('brightFileInput');
    const editorContainer = document.getElementById('brightEditorContainer');
    const sandboxImg = document.getElementById('brightSandboxImage');
    const slider = document.getElementById('brightFactorSlider');

    if (!uploadZone || !fileInput) return;

    uploadZone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', async (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        try {
          const img = await loadImageElement(file);
          brightState.file = file;
          brightState.imageElement = img;

          sandboxImg.src = img.src;
          editorContainer.style.display = 'block';
          uploadZone.style.display = 'none';
          document.getElementById('brightResultCard').hidden = true;

          brightState.bias = 0;
          if (slider) slider.value = 0;
          updateBrightnessUI();

        } catch (err) {
          alert('Failed to load image: ' + err.message);
        }
      }
    });

    window.handleBrightDrop = function (e) {
      e.preventDefault();
      uploadZone.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        fileInput.files = e.dataTransfer.files;
        fileInput.dispatchEvent(new Event('change'));
      }
    };

    window.updateBrightSliderLabel = function (val) {
      brightState.bias = parseInt(val, 10);
      const suffix = brightState.bias > 0 ? `+${val}%` : `${val}%`;
      document.getElementById('brightFactorLabel').textContent = brightState.bias === 0 ? '0% (Default)' : suffix;
      updateBrightnessUI();
    };

    function updateBrightnessUI() {
      if (sandboxImg) {
        const pct = 100 + brightState.bias;
        sandboxImg.style.filter = `brightness(${pct}%)`;
      }
    }

    window.triggerImageBrightnessAdjustment = async function () {
      if (!brightState.file || !brightState.imageElement) return;

      try {
        const img = brightState.imageElement;
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext('2d');
        const pct = 100 + brightState.bias;
        
        ctx.filter = `brightness(${pct}%)`;
        ctx.drawImage(img, 0, 0);

        const originalType = brightState.file.type || 'image/jpeg';
        const blob = await new Promise(resolve => canvas.toBlob(resolve, originalType, 0.95));

        document.getElementById('brightResultOrigDesc').textContent = `${img.width}x${img.height} (${formatFileSize(brightState.file.size)})`;
        document.getElementById('brightResultNewDesc').textContent = `${img.width}x${img.height} (${formatFileSize(blob.size)})`;
        
        const saving = brightState.file.size - blob.size;
        document.getElementById('brightResultRatioDesc').textContent = saving > 0 ? `${formatFileSize(saving)} smaller` : 'Filtered';

        const dlUrl = URL.createObjectURL(blob);
        document.getElementById('brightAfterPreview').src = dlUrl;

        const downloadBtn = document.getElementById('brightDownloadBtn');
        downloadBtn.href = dlUrl;
        
        const ext = originalType.split('/')[1] || 'jpg';
        const prefix = document.getElementById('brightFilenamePrefix').value.trim() || 'lighting-adjusted';
        downloadBtn.download = `${prefix}-${Date.now()}.${ext}`;

        document.getElementById('brightResultCard').hidden = false;
        document.getElementById('brightResultCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      } catch (err) {
        alert('Exposure processing failed: ' + err.message);
      }
    };

    window.resetBrightTool = function () {
      brightState.file = null;
      brightState.imageElement = null;
      fileInput.value = '';
      editorContainer.style.display = 'none';
      uploadZone.style.display = 'flex';
      document.getElementById('brightResultCard').hidden = true;
    };
  }

  // ==========================================
  // INITIALIZE CONSOLE TRIGGERS
  // ==========================================

  function initAll() {
    initImageResizer();
    initJtpConverter();
    initPtjConverter();
    initWebpConverter();
    initBackgroundRemover();
    initHeicToJpg();
    initImageCropper();
    initImageRotator();
    initImageFlipper();
    initBrightnessAdjuster();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

})();
