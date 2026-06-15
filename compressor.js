/**
 * imagecon - Client-Side Image Compressor & Binary-Search Size Finder
 * Handles real-time locally computed image compression to exact target sizes (e.g. 20KB).
 */

(function() {
  'use strict';

  // ==========================================
  // STATE MANAGEMENT
  // ==========================================

  const homeState = {
    file: null,
    targetKB: 20,
    format: 'image/jpeg'
  };

  const compState = {
    file: null,
    targetKB: 20,
    format: 'image/jpeg',
    mode: 'target-kb', // 'target-kb' or 'manual-quality'
    manualQuality: 80,
    enableResize: false,
    maxWidth: 1920,
    maxHeight: 1080,
    customPrefix: 'compressed-imagecon'
  };

  // ==========================================
  // CORE COMPREHENSIVE UTILITIES
  // ==========================================

  /**
   * File size formatting helper
   * Matches: <1024 return "512 B", <1048576 return "45.2 KB", else "2.4 MB"
   */
  function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    const dm = i === 0 ? 0 : 1; // display no decimal for Bytes, 1 decimal for KB/MB
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  /**
   * Complete validation logic
   * Checks for type support and enforces 50MB file size limit
   */
  function validateFile(file) {
    if (!file) {
      return { valid: false, error: 'No file was provided.' };
    }
    const filenameLower = file.name.toLowerCase();
    const isImage = file.type.startsWith('image/');
    const isHEIC = filenameLower.endsWith('.heic') || filenameLower.endsWith('.heif');
    
    if (!isImage && !isHEIC) {
      return { valid: false, error: 'Unsupported file type. Please select a valid JPG, PNG, WebP, or HEIC image.' };
    }

    const maxLimitBytes = 50 * 1024 * 1024; // 50MB
    if (file.size > maxLimitBytes) {
      return { valid: false, error: 'File size exceeds the 50MB maximum safety threshold. Please choose a smaller file.' };
    }

    return { valid: true };
  }

  /**
   * Lazy load HEIC Converter script from CDN and translate blob
   */
  async function convertHEICtoJPEG(file) {
    if (typeof window.heic2any === 'undefined') {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js';
        script.onload = resolve;
        script.onerror = () => reject(new Error('Failed to load HEIC to JPEG conversion compiler from CDN. Keep online to use HEIC parsing.'));
        document.head.appendChild(script);
      });
    }

    try {
      const conversionResult = await window.heic2any({
        blob: file,
        toType: 'image/jpeg',
        quality: 0.85
      });

      if (Array.isArray(conversionResult)) {
        return conversionResult[0];
      }
      return conversionResult;
    } catch (err) {
      throw new Error(`HEIC Conversion Failure: ${err.message || err}`);
    }
  }

  /**
   * Helper load local file to HTMLImageElement
   */
  function loadImageElement(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = function(e) {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Loaded source is not a valid viewport image.'));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error('Unable to parse file stream into memory.'));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Progress simulator during bisection steps
   */
  function simulateProgress(progressFillEl, progressTextEl, onComplete) {
    if (!progressFillEl) return;
    
    let currentPct = 0;
    progressFillEl.style.width = '0%';
    if (progressTextEl) progressTextEl.textContent = 'Analyzing pixels...';

    const interval = setInterval(() => {
      if (currentPct < 90) {
        currentPct += Math.floor(Math.random() * 8) + 2;
        if (currentPct > 90) currentPct = 90;
        progressFillEl.style.width = `${currentPct}%`;
        if (progressTextEl) {
          progressTextEl.textContent = `Optimizing array weights: ${currentPct}%...`;
        }
      }
    }, 120);

    return {
      finish: (finalMessage = 'Rendering output...') => {
        clearInterval(interval);
        progressFillEl.style.width = '100%';
        if (progressTextEl) progressTextEl.textContent = finalMessage;
        setTimeout(() => {
          if (onComplete) onComplete();
        }, 150);
      },
      abort: () => {
        clearInterval(interval);
        progressFillEl.style.width = '0%';
      }
    };
  }

  /**
   * Core Binary Search Quality Selection Loop
   * Fits JPG/WebP quality coordinates or scale-grids PNG dimensions within desired targetBytes.
   */
  async function compressToTargetKB(file, targetKB, outputFormat, resizeConfig = null) {
    // Stage 1: HEIC Conversion
    let processedFile = file;
    if (file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif')) {
      processedFile = await convertHEICtoJPEG(file);
    }

    // Stage 2: Load binary as image source
    const img = await loadImageElement(processedFile);
    
    // Stage 3: Initial sizing computations
    let originalWidth = img.width;
    let originalHeight = img.height;

    // Apply custom Max-Width & Max-Height boundary constraints if scaling check is checked
    if (resizeConfig && resizeConfig.enabled) {
      const scaleX = resizeConfig.maxWidth / originalWidth;
      const scaleY = resizeConfig.maxHeight / originalHeight;
      const minScaleFactor = Math.min(scaleX, scaleY);
      
      if (minScaleFactor < 1) {
        originalWidth = Math.round(originalWidth * minScaleFactor);
        originalHeight = Math.round(originalHeight * minScaleFactor);
      }
    } else {
      // General safety grid fallback to avoid infinite canvas heap crash on ultra high resolutions (e.g. 8K)
      const safetyLimit = 3840;
      if (originalWidth > safetyLimit || originalHeight > safetyLimit) {
        const factor = safetyLimit / Math.max(originalWidth, originalHeight);
        originalWidth = Math.round(originalWidth * factor);
        originalHeight = Math.round(originalHeight * factor);
      }
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    const targetBytes = targetKB * 1024;

    // Special PNG Handling: PNG is strictly lossless, can only adjust dimension scales to hit target boundaries
    if (outputFormat === 'image/png') {
      let minScale = 0.05;
      let maxScale = 1.0;
      let bestScale = 0.85;
      let bestBlob = null;
      let iterations = 0;

      // Iteratively check scale coordinates
      while (iterations < 12) {
        const midScale = (minScale + maxScale) / 2;
        const width = Math.max(16, Math.round(originalWidth * midScale));
        const height = Math.max(16, Math.round(originalHeight * midScale));
        
        canvas.width = width;
        canvas.height = height;
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const currentBlob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        
        if (!bestBlob || Math.abs(currentBlob.size - targetBytes) < Math.abs(bestBlob.size - targetBytes)) {
          bestBlob = currentBlob;
          bestScale = midScale;
        }

        if (currentBlob.size > targetBytes) {
          maxScale = midScale; // Dimensions too heavy, reduce boundary
        } else {
          minScale = midScale; // Dimensions lightweight, can increase scope
        }

        // Break early if we hit extremely precise range (within 2%)
        if (Math.abs(currentBlob.size - targetBytes) < (targetBytes * 0.02)) {
          break;
        }

        iterations++;
      }

      return {
        blob: bestBlob,
        width: Math.round(originalWidth * bestScale),
        height: Math.round(originalHeight * bestScale),
        quality: 1.0,
        scale: bestScale
      };
    }

    // Standard JPG / WebP quality bisection algorithm
    canvas.width = originalWidth;
    canvas.height = originalHeight;
    ctx.clearRect(0, 0, originalWidth, originalHeight);
    ctx.drawImage(img, 0, 0, originalWidth, originalHeight);

    let minQ = 0.01;
    let maxQ = 0.99;
    let bestQ = 0.75;
    let bestBlob = null;
    let iterations = 0;

    while (iterations < 16) {
      const midQ = (minQ + maxQ) / 2;
      const currentBlob = await new Promise(resolve => canvas.toBlob(resolve, outputFormat, midQ));
      
      if (!bestBlob || Math.abs(currentBlob.size - targetBytes) < Math.abs(bestBlob.size - targetBytes)) {
        bestBlob = currentBlob;
        bestQ = midQ;
      }

      if (currentBlob.size > targetBytes) {
        maxQ = midQ; // Output is too large, drop quality index
      } else {
        minQ = midQ; // Output fits constraints, expand quality headroom
      }

      // Break early if we settle within 2% margin
      if (Math.abs(currentBlob.size - targetBytes) < (targetBytes * 0.02)) {
        break;
      }

      iterations++;
    }

    return {
      blob: bestBlob,
      width: originalWidth,
      height: originalHeight,
      quality: bestQ,
      scale: 1.0
    };
  }

  // ==========================================
  // SYSTEM 1: HOMEPAGE COMPRESSOR ENGINE
  // ==========================================

  function initHomeCompressor() {
    const uploadZone = document.getElementById('homeUploadZone');
    const fileInput = document.getElementById('homeFileInput');
    const compressBtn = document.getElementById('homeCompressBtn');
    const progressContainer = document.getElementById('homeProgress');
    const progressFill = document.getElementById('homeProgressFill');
    const progressText = document.getElementById('homeProgressText');
    const resultCard = document.getElementById('homeResult');

    const originalSizeEl = document.getElementById('originalSize');
    const compressedSizeEl = document.getElementById('compressedSize');
    const reductionPctEl = document.getElementById('reductionPct');
    const outputFormatEl = document.getElementById('outputFormat');
    const downloadBtn = document.getElementById('downloadBtn');
    const customKBInput = document.getElementById('customKB');

    if (!uploadZone || !fileInput) return; // Not on home screen

    // Click trigger on upload zone
    uploadZone.onclick = () => fileInput.click();
    
    // Key trigger for keyboard layout focus accessibility
    uploadZone.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    };

    fileInput.onchange = (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        const validation = validateFile(file);
        
        if (!validation.valid) {
          alert(validation.error);
          return;
        }

        homeState.file = file;

        // Visual layout updates
        uploadZone.style.borderColor = 'var(--primary)';
        const textEl = uploadZone.querySelector('.upload-text');
        const subtextEl = uploadZone.querySelector('.upload-subtext');
        if (textEl) textEl.textContent = `File Loaded: ${file.name}`;
        if (subtextEl) subtextEl.textContent = `Base Size: ${formatFileSize(file.size)}`;

        if (compressBtn) {
          compressBtn.disabled = false;
        }
        
        if (resultCard) resultCard.hidden = true;
      }
    };

    // Preset chips setter
    window.setPreset = function(kbValue) {
      homeState.targetKB = kbValue;
      
      // Toggle CSS class states
      document.querySelectorAll('#hero-compressor .preset-chips .chip').forEach(chip => {
        if (chip.textContent.trim() === `${kbValue}KB`) {
          chip.classList.add('active');
        } else {
          chip.classList.remove('active');
        }
      });

      if (customKBInput) {
        customKBInput.value = kbValue;
      }
    };

    // Input slider callback synchronizer
    window.syncCustomPreset = function(value) {
      const kb = parseInt(value, 10);
      if (!isNaN(kb) && kb > 0) {
        homeState.targetKB = kb;
        
        document.querySelectorAll('#hero-compressor .preset-chips .chip').forEach(chip => {
          if (chip.textContent.trim() === `${kb}KB`) {
            chip.classList.add('active');
          } else {
            chip.classList.remove('active');
          }
        });
      }
    };

    // Output format setter
    window.setFormat = function(button, formatType) {
      if (formatType === 'jpeg') homeState.format = 'image/jpeg';
      else if (formatType === 'png') homeState.format = 'image/png';
      else if (formatType === 'webp') homeState.format = 'image/webp';

      document.querySelectorAll('#hero-compressor .format-toggle .format-btn').forEach(btn => {
        if (btn === button) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
    };

    // Drop handler
    window.handleHomeDrop = function(e) {
      e.preventDefault();
      uploadZone.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        fileInput.files = e.dataTransfer.files;
        fileInput.dispatchEvent(new Event('change'));
      }
    };

    // Reset workflow
    window.resetHomeTool = function() {
      homeState.file = null;
      fileInput.value = '';
      if (compressBtn) compressBtn.disabled = true;
      if (resultCard) resultCard.hidden = true;
      if (progressContainer) progressContainer.hidden = true;

      uploadZone.style.borderColor = 'var(--primary)';
      const textEl = uploadZone.querySelector('.upload-text');
      const subtextEl = uploadZone.querySelector('.upload-subtext');
      if (textEl) textEl.textContent = 'Drop your image here, or click to browse';
      if (subtextEl) subtextEl.textContent = 'Supports JPG, PNG, WebP, HEIC — Max 50MB';
    };

    // Compress execution triggers
    window.startHomeCompression = async function() {
      if (!homeState.file) return;

      if (compressBtn) compressBtn.disabled = true;
      if (progressContainer) progressContainer.hidden = false;

      const loader = simulateProgress(progressFill, progressText, () => {
        if (progressContainer) progressContainer.hidden = true;
      });

      try {
        const result = await compressToTargetKB(homeState.file, homeState.targetKB, homeState.format);
        
        loader.finish('Optimized structure generated.');

        // Render results parameters
        if (originalSizeEl) originalSizeEl.textContent = formatFileSize(homeState.file.size);
        if (compressedSizeEl) compressedSizeEl.textContent = formatFileSize(result.blob.size);
        
        const originalBytes = homeState.file.size;
        const compressedBytes = result.blob.size;
        const diffPercent = ((originalBytes - compressedBytes) / originalBytes * 100).toFixed(0);
        
        if (reductionPctEl) {
          reductionPctEl.textContent = diffPercent > 0 ? `${diffPercent}% reduction` : '0% (fit matches file)';
        }

        if (outputFormatEl) {
          outputFormatEl.textContent = homeState.format.split('/')[1].toUpperCase();
        }

        if (downloadBtn) {
          const dlUrl = URL.createObjectURL(result.blob);
          downloadBtn.href = dlUrl;
          
          let extension = 'jpg';
          if (homeState.format === 'image/png') extension = 'png';
          else if (homeState.format === 'image/webp') extension = 'webp';

          const originalName = homeState.file.name;
          const cleanName = originalName.substring(0, originalName.lastIndexOf('.')) || 'imagecon_compressed';
          downloadBtn.download = `${cleanName}_${homeState.targetKB}KB.${extension}`;
        }

        if (resultCard) resultCard.hidden = false;

      } catch (err) {
        loader.abort();
        console.error(err);
        alert('An offset error occurred during compression. Try changing target sizes.');
        if (compressBtn) compressBtn.disabled = false;
        if (progressContainer) progressContainer.hidden = true;
      }
    };
  }

  // ==========================================
  // SYSTEM 2: DEDICATED TOOL COMPRESSOR ENGINE
  // ==========================================

  function initDedicatedCompressor() {
    const uploadZone = document.getElementById('compUploadZone');
    const fileInput = document.getElementById('compFileInput');
    const compressBtn = document.getElementById('compCompressBtn');
    
    // Settings toggles
    const modeKBBtn = document.getElementById('modeKBBtn');
    const modePercentBtn = document.getElementById('modePercentBtn');
    const targetKBSection = document.getElementById('targetKBSection');
    const manualQualitySection = document.getElementById('manualQualitySection');
    
    // Fields
    const customKBInput = document.getElementById('compCustomKB');
    const qualitySlider = document.getElementById('compQualitySlider');
    const sliderValueLabel = document.getElementById('sliderValueLabel');
    const resizeCheckbox = document.getElementById('compResizeCheckbox');
    const resizeFields = document.getElementById('resizeFields');
    const maxWidthInput = document.getElementById('compMaxWidth');
    const maxHeightInput = document.getElementById('compMaxHeight');
    const customNameInput = document.getElementById('compCustomName');

    // loaded specs
    const fileInfoPanel = document.getElementById('fileInfoPanel');
    const infoFileName = document.getElementById('infoFileName');
    const infoFileSize = document.getElementById('infoFileSize');
    const infoFileType = document.getElementById('infoFileType');
    const infoFileDims = document.getElementById('infoFileDims');

    // Previews
    const previewPanel = document.getElementById('compPreviewPanel');
    const beforePreview = document.getElementById('compBeforePreview');
    const afterPreview = document.getElementById('compAfterPreview');

    // Output Progress and results
    const progressContainer = document.getElementById('compProgress');
    const progressFill = document.getElementById('compProgressFill');
    const progressText = document.getElementById('compProgressText');
    const resultCard = document.getElementById('compResult');

    const originalSizeEl = document.getElementById('compOriginalSize');
    const compressedSizeEl = document.getElementById('compCompressedSize');
    const reductionPctEl = document.getElementById('compReductionPct');
    const outputFormatEl = document.getElementById('compOutputFormat');
    const downloadBtn = document.getElementById('compDownloadBtn');

    if (!uploadZone || !fileInput) return; // Not on dedicated screen

    // Click zone listener
    uploadZone.onclick = () => fileInput.click();
    
    uploadZone.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    };

    fileInput.onchange = (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        const validation = validateFile(file);
        
        if (!validation.valid) {
          alert(validation.error);
          return;
        }

        compState.file = file;

        // Visual layout updates
        uploadZone.style.borderColor = 'var(--primary)';
        const textEl = uploadZone.querySelector('.upload-text');
        const subtextEl = uploadZone.querySelector('.upload-subtext');
        if (textEl) textEl.textContent = `File Loaded: ${file.name}`;
        if (subtextEl) subtextEl.textContent = `Size: ${formatFileSize(file.size)}`;

        // Populate detail indicators spec blocks
        if (fileInfoPanel) {
          if (infoFileName) infoFileName.textContent = file.name;
          if (infoFileSize) infoFileSize.textContent = formatFileSize(file.size);
          if (infoFileType) infoFileType.textContent = file.type || 'image/HEIC (camera format)';
          
          // Get dimension parameters asynchronously
          const imgLoader = new Image();
          imgLoader.onload = () => {
            if (infoFileDims) infoFileDims.textContent = `${imgLoader.width} x ${imgLoader.height} px`;
          };
          imgLoader.src = URL.createObjectURL(file);

          fileInfoPanel.style.display = 'block';
        }

        // Preview rendering
        if (beforePreview) {
          beforePreview.src = URL.createObjectURL(file);
        }

        if (compressBtn) {
          compressBtn.disabled = false;
        }
        
        if (resultCard) resultCard.hidden = true;
        if (previewPanel) previewPanel.style.display = 'none';
      }
    };

    // Mode Toggle Callback
    window.switchCompressionMode = function(modeValue) {
      compState.mode = modeValue;
      if (modeValue === 'target-kb') {
        if (modeKBBtn) modeKBBtn.classList.add('active');
        if (modePercentBtn) modePercentBtn.classList.remove('active');
        if (targetKBSection) targetKBSection.style.display = 'block';
        if (manualQualitySection) manualQualitySection.style.display = 'none';
      } else {
        if (modePercentBtn) modePercentBtn.classList.add('active');
        if (modeKBBtn) modeKBBtn.classList.remove('active');
        if (targetKBSection) targetKBSection.style.display = 'none';
        if (manualQualitySection) manualQualitySection.style.display = 'block';
      }
    };

    // Slider quality update
    window.updateQualitySliderValue = function(val) {
      compState.manualQuality = parseInt(val, 10);
      if (sliderValueLabel) sliderValueLabel.textContent = `${val}%`;
    };

    // Toggle Sizing restraints checkbox
    window.toggleResizeConstraints = function(isEnabled) {
      compState.enableResize = isEnabled;
      if (resizeFields) {
        if (isEnabled) {
          resizeFields.style.opacity = '1';
          resizeFields.style.pointerEvents = 'auto';
        } else {
          resizeFields.style.opacity = '0.5';
          resizeFields.style.pointerEvents = 'none';
        }
      }
    };

    // Dedicated Page presets setter
    window.setCompPreset = function(kbValue) {
      compState.targetKB = kbValue;
      
      document.querySelectorAll('#settings-section .preset-chips .chip').forEach(chip => {
        if (chip.textContent.trim() === `${kbValue}KB`) {
          chip.classList.add('active');
        } else {
          chip.classList.remove('active');
        }
      });

      if (customKBInput) {
        customKBInput.value = kbValue;
      }
    };

    // Custom KB Sync input setter
    window.syncCompCustomPreset = function(value) {
      const kb = parseInt(value, 10);
      if (!isNaN(kb) && kb > 0) {
        compState.targetKB = kb;
        
        document.querySelectorAll('#settings-section .preset-chips .chip').forEach(chip => {
          if (chip.textContent.trim() === `${kb}KB`) {
            chip.classList.add('active');
          } else {
            chip.classList.remove('active');
          }
        });
      }
    };

    // Change format
    window.setCompFormat = function(button, formatType) {
      if (formatType === 'jpeg') compState.format = 'image/jpeg';
      else if (formatType === 'png') compState.format = 'image/png';
      else if (formatType === 'webp') compState.format = 'image/webp';

      document.querySelectorAll('#settings-section .format-toggle .format-btn').forEach(btn => {
        if (btn === button) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
    };

    // Drop handler
    window.handleCompDrop = function(e) {
      e.preventDefault();
      uploadZone.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        fileInput.files = e.dataTransfer.files;
        fileInput.dispatchEvent(new Event('change'));
      }
    };

    // Reset tool
    window.resetCompTool = function() {
      compState.file = null;
      fileInput.value = '';
      if (compressBtn) compressBtn.disabled = true;
      if (resultCard) resultCard.hidden = true;
      if (progressContainer) progressContainer.hidden = true;
      if (fileInfoPanel) fileInfoPanel.style.display = 'none';
      if (previewPanel) previewPanel.style.display = 'none';

      uploadZone.style.borderColor = 'var(--primary)';
      const textEl = uploadZone.querySelector('.upload-text');
      const subtextEl = uploadZone.querySelector('.upload-subtext');
      if (textEl) textEl.textContent = 'Drag & drop your image here, or browse files';
      if (subtextEl) subtextEl.textContent = 'Supports PNG, JPG, JPEG, WebP, HEIC up to 50MB (Raw smartphone photos)';
    };

    // Compression core execute wrapper
    window.startDedicatedCompression = async function() {
      if (!compState.file) return;

      if (compressBtn) compressBtn.disabled = true;
      if (progressContainer) progressContainer.hidden = false;

      const loader = simulateProgress(progressFill, progressText, () => {
        if (progressContainer) progressContainer.hidden = true;
      });

      try {
        let finalBlob = null;
        let finalWidth = 0;
        let finalHeight = 0;

        // Custom resizing bounds parameters
        const resizeConfig = {
          enabled: compState.enableResize,
          maxWidth: parseInt(maxWidthInput?.value, 10) || 1920,
          maxHeight: parseInt(maxHeightInput?.value, 10) || 1080
        };

        if (compState.mode === 'target-kb') {
          // Exact Target Fit Compression using bisection search
          const result = await compressToTargetKB(compState.file, compState.targetKB, compState.format, resizeConfig);
          finalBlob = result.blob;
          finalWidth = result.width;
          finalHeight = result.height;
        } else {
          // Fixed Manual Quality compression (no loop, single calculation)
          let processedFile = compState.file;
          if (compState.file.name.toLowerCase().endsWith('.heic') || compState.file.name.toLowerCase().endsWith('.heif')) {
            processedFile = await convertHEICtoJPEG(compState.file);
          }
          const img = await loadImageElement(processedFile);
          
          let width = img.width;
          let height = img.height;

          if (resizeConfig.enabled) {
            const scaleX = resizeConfig.maxWidth / width;
            const scaleY = resizeConfig.maxHeight / height;
            const scaleFactor = Math.min(scaleX, scaleY);
            if (scaleFactor < 1) {
              width = Math.round(width * scaleFactor);
              height = Math.round(height * scaleFactor);
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          if (compState.format === 'image/png') {
            finalBlob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
          } else {
            finalBlob = await new Promise(resolve => canvas.toBlob(resolve, compState.format, compState.manualQuality / 100));
          }
          
          finalWidth = width;
          finalHeight = height;
        }

        loader.finish('Optimized output array compiled successfully.');

        // Render parameters and downloadable URLs
        if (originalSizeEl) originalSizeEl.textContent = formatFileSize(compState.file.size);
        if (compressedSizeEl) compressedSizeEl.textContent = formatFileSize(finalBlob.size);

        const originalBytes = compState.file.size;
        const compressedBytes = finalBlob.size;
        const pctDiff = ((originalBytes - compressedBytes) / originalBytes * 100).toFixed(0);
        if (reductionPctEl) {
          reductionPctEl.textContent = pctDiff > 0 ? `${pctDiff}% reduction` : '0% (size kept)';
        }

        if (outputFormatEl) {
          outputFormatEl.textContent = compState.format.split('/')[1].toUpperCase();
        }

        // Render preview panel images
        if (afterPreview) {
          afterPreview.src = URL.createObjectURL(finalBlob);
        }

        if (previewPanel) {
          previewPanel.style.display = 'block';
        }

        if (downloadBtn) {
          const dlUrl = URL.createObjectURL(finalBlob);
          downloadBtn.href = dlUrl;

          let extension = 'jpg';
          if (compState.format === 'image/png') extension = 'png';
          else if (compState.format === 'image/webp') extension = 'webp';

          // Custom Prefix checking
          const userPrefix = customNameInput?.value.trim() || compState.customPrefix;
          const originalName = compState.file.name;
          const baseName = originalName.substring(0, originalName.lastIndexOf('.')) || 'image';
          
          downloadBtn.download = `${userPrefix}-${baseName}.${extension}`;
        }

        if (resultCard) resultCard.hidden = false;

      } catch (err) {
        loader.abort();
        console.error(err);
        alert('An unexpected error occurred during image compilation. Try matching different dimension parameters.');
        if (compressBtn) compressBtn.disabled = false;
        if (progressContainer) progressContainer.hidden = true;
      }
    };
  }

  // ==========================================
  // CONSOLE INITIALIZATION TRIGGER
  // ==========================================

  function initAll() {
    initHomeCompressor();
    initDedicatedCompressor();
    
    // Automatically trigger Related Tools layout if catalog system exists
    try {
      if (window.TOOLS_CATALOG && window.TOOLS_CATALOG.SmartSuggest) {
        window.TOOLS_CATALOG.SmartSuggest.renderSuggestedTools('image-compressor');
      }
    } catch (e) {
      // quiet fallback if catalog isn't fully loaded
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

})();
