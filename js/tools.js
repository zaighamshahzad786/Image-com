/**
 * imagecon - Image Tools Directory Catalog
 * Stores definition metadata for all 60 tools and manages dynamic listing, filtering, and smart recommendations.
 */

(function () {
  'use strict';

  const TOOLS_DATA = [
    // === COMPRESS CATEGORY (8) ===
    {
      id: 'image-compressor',
      name: 'Image Compressor',
      description: 'Compress JPG, PNG, and WebP images to any target KB size instantly.',
      category: 'compress',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h6v6H4zM14 4h6v6h-6zM4 4h6v6H4zM14 14h6v6h-6z"/></svg>`,
      url: '/tools/image-compressor/',
      badge: 'Popular',
      keywords: ['compress', 'reduce', 'smaller', 'kb', 'size']
    },
    {
      id: 'jpg-compressor',
      name: 'JPEG Compressor',
      description: 'Lossy optimization specifically crafted for JPG files to minimize footprint.',
      category: 'compress',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>`,
      url: '/tools/compress-jpeg/',
      badge: null,
      keywords: ['jpg', 'jpeg', 'compress', 'optimize']
    },
    {
      id: 'png-compressor',
      name: 'PNG Compressor',
      description: 'Lossless compression preserving full transparency layers and fine details.',
      category: 'compress',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>`,
      url: '/tools/compress-png/',
      badge: null,
      keywords: ['png', 'compress', 'transparent', 'lossless']
    },
    {
      id: 'webp-compressor',
      name: 'WebP Compressor',
      description: 'Highly advanced custom compressor tuning Google WebP parameters.',
      category: 'compress',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/></svg>`,
      url: '/tools/compress-webp/',
      badge: 'Web Standard',
      keywords: ['webp', 'compress', 'google', 'modern']
    },
    {
      id: 'gif-compressor',
      name: 'GIF Compressor',
      description: 'Reduce animated GIF sizes by dropping redundant duplicate frames.',
      category: 'compress',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M12 6v6l4 2"/></svg>`,
      url: '/tools/compress-gif/',
      badge: null,
      keywords: ['gif', 'animate', 'compress', 'reduce']
    },
    {
      id: 'bulk-compressor',
      name: 'Bulk Image Compressor',
      description: 'Batch process up to 100 images simultaneously securely in your client.',
      category: 'compress',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
      url: '/tools/bulk-compressor/',
      badge: 'Efficient',
      keywords: ['bulk', 'batch', 'multi', 'compress']
    },
    {
      id: 'lossless-compressor',
      name: 'Lossless Compressor',
      description: 'Squeeze the maximum bytes out of files while preserving exact binary visual pixels.',
      category: 'compress',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>`,
      url: '/tools/lossless-compressor/',
      badge: null,
      keywords: ['lossless', 'exact', 'compress', 'perfection']
    },
    {
      id: 'lossy-compressor',
      name: 'Lossy Compressor',
      description: 'Maximum compression option utilizing smart human-eye visibility profiles.',
      category: 'compress',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 2a9 9 0 0 0-9 9m9-9a9 9 0 0 1 9 9m-9-9v18m0-18h9m0 0a9 9 0 0 1-9 9"/></svg>`,
      url: '/tools/lossy-compressor/',
      badge: null,
      keywords: ['lossy', 'extreme', 'compress', 'optimize']
    },

    // === CONVERT CATEGORY (15) ===
    {
      id: 'jpg-to-png',
      name: 'JPG to PNG Converter',
      description: 'Convert standard JPG pictures to PNG format for transparency grids.',
      category: 'convert',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
      url: '/tools/jpg-to-png/',
      badge: 'Free',
      keywords: ['jpg', 'png', 'convert', 'transparency']
    },
    {
      id: 'png-to-jpg',
      name: 'PNG to JPG Converter',
      description: 'Flatten transparent PNG layouts to high quality lightweight JPG sheets.',
      category: 'convert',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>`,
      url: '/tools/png-to-jpg/',
      badge: null,
      keywords: ['png', 'jpg', 'convert', 'flatten']
    },
    {
      id: 'webp-to-jpg',
      name: 'WebP to JPG Converter',
      description: 'Convert modern WebP assets back to fully compatible standard JPG format.',
      category: 'convert',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
      url: '/tools/webp-to-jpg/',
      badge: null,
      keywords: ['webp', 'jpg', 'convert', 'compat']
    },
    {
      id: 'jpg-to-webp',
      name: 'JPG to WebP Converter',
      description: 'Convert vintage JPEG sheets into modern compact Google WebP files.',
      category: 'convert',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>`,
      url: '/tools/jpg-to-webp/',
      badge: 'Highly Recommended',
      keywords: ['jpg', 'webp', 'convert', 'web']
    },
    {
      id: 'png-to-webp',
      name: 'PNG to WebP Converter',
      description: 'Transform PNG layouts into alpha-supporting WebP codes to speed up webpages.',
      category: 'convert',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
      url: '/tools/png-to-webp/',
      badge: null,
      keywords: ['png', 'webp', 'convert', 'performance']
    },
    {
      id: 'webp-to-png',
      name: 'WebP to PNG Converter',
      description: 'Extract elements of a Google WebP vector layer into an editable standard PNG file.',
      category: 'convert',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
      url: '/tools/webp-to-png/',
      badge: null,
      keywords: ['webp', 'png', 'convert', 'export']
    },
    {
      id: 'bmp-to-jpg',
      name: 'BMP to JPG Converter',
      description: 'Squeeze heavy uncompressed BMP windows files into light JPEG layouts.',
      category: 'convert',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/></svg>`,
      url: '/tools/bmp-to-jpg/',
      badge: null,
      keywords: ['bmp', 'jpg', 'convert', 'windows']
    },
    {
      id: 'jpg-to-bmp',
      name: 'JPG to BMP Converter',
      description: 'Restore uncompressed raw structures from heavily altered JPG screens.',
      category: 'convert',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`,
      url: '/tools/jpg-to-bmp/',
      badge: null,
      keywords: ['jpg', 'bmp', 'convert', 'bitmap']
    },
    {
      id: 'gif-to-jpg',
      name: 'GIF to JPG Converter',
      description: 'Split GIF cycles or single capture structures straight to JPEG files.',
      category: 'convert',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/></svg>`,
      url: '/tools/gif-to-jpg/',
      badge: null,
      keywords: ['gif', 'jpg', 'convert', 'frame']
    },
    {
      id: 'jpg-to-gif',
      name: 'JPG to GIF Converter',
      description: 'Wrap JPG layouts or capture multiple frames into looping animated frames.',
      category: 'convert',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
      url: '/tools/jpg-to-gif/',
      badge: null,
      keywords: ['jpg', 'gif', 'convert', 'animate']
    },
    {
      id: 'tiff-to-jpg',
      name: 'TIFF to JPG Converter',
      description: 'Convert desktop-grade scanned TIFF prints to compressed general web JPG formats.',
      category: 'convert',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
      url: '/tools/tiff-to-jpg/',
      badge: null,
      keywords: ['tiff', 'jpg', 'convert', 'scan']
    },
    {
      id: 'jpg-to-tiff',
      name: 'JPG to TIFF Converter',
      description: 'Reorganize simple JPG segments back to multi-page publication grade TIFF patterns.',
      category: 'convert',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="15" x2="15.01" y2="15"/></svg>`,
      url: '/tools/jpg-to-tiff/',
      badge: null,
      keywords: ['jpg', 'tiff', 'convert', 'print']
    },
    {
      id: 'svg-to-png',
      name: 'SVG to PNG Converter',
      description: 'Rasterize path vectors in SVG to scalable bitmap PNG matrices at any dimension.',
      category: 'convert',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
      url: '/tools/svg-to-png/',
      badge: 'Utility',
      keywords: ['svg', 'png', 'convert', 'raster']
    },
    {
      id: 'png-to-svg',
      name: 'PNG to SVG Converter',
      description: 'Autotrace outline vectors from clean silhouette PNG transparent files.',
      category: 'convert',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.5 16.5c-1.5 1.25-2.5 3.5-2.5 3.5h16s-1-2.25-2.5-3.5m-11 0c2.5-4 4.5-9.5 4.5-12.5 0 3 2 8.5 4.5 12.5m-9 0h9"/></svg>`,
      url: '/tools/png-to-svg/',
      badge: null,
      keywords: ['png', 'svg', 'convert', 'vectorize']
    },
    {
      id: 'heic-to-jpg',
      name: 'HEIC to JPG Converter',
      description: 'Convert iPhone camera output logs securely on your local device to common JPEG.',
      category: 'convert',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
      url: '/tools/heic-to-jpg/',
      badge: 'Best For Apple Users',
      keywords: ['heic', 'heif', 'jpg', 'apple', 'iphone']
    },

    // === RESIZE CATEGORY (8) ===
    {
      id: 'image-resizer',
      name: 'Image Resizer',
      description: 'Resize image dimensions down to any custom width and height parameters.',
      category: 'resize',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>`,
      url: '/tools/image-resizer/',
      badge: 'Essential',
      keywords: ['resize', 'dimensions', 'width', 'height', 'scale']
    },
    {
      id: 'bulk-resizer',
      name: 'Bulk Image Resizer',
      description: 'Alter heights and widths for multiple items in parallel instantly.',
      category: 'resize',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 2H9a2 2 0 0 0-2 2v1h8a2 2 0 0 1 2 2v8h1a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zM15 7H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/></svg>`,
      url: '/tools/bulk-resizer/',
      badge: null,
      keywords: ['bulk', 'resizer', 'dimensions', 'batch']
    },
    {
      id: 'resize-to-kb',
      name: 'Resize to KB',
      description: 'Scale down width coordinates dynamically until file fits inside your KB goal.',
      category: 'resize',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`,
      url: '/tools/resize-to-kb/',
      badge: null,
      keywords: ['resize', 'kb', 'bytes', 'limit']
    },
    {
      id: 'resize-to-mb',
      name: 'Resize to MB',
      description: 'Bound high definitions within exactly 1MB or 2MB print standards safely.',
      category: 'resize',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM9 3a3 3 0 0 0-3 3v12a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/></svg>`,
      url: '/tools/resize-to-mb/',
      badge: null,
      keywords: ['resize', 'mb', 'megabytes', 'print']
    },
    {
      id: 'resize-instagram',
      name: 'Instagram Image Resizer',
      description: 'Crop structures cleanly to 1:1 square, 4:5 vertical, or 16:9 story grids.',
      category: 'resize',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01"/></svg>`,
      url: '/tools/resize-instagram/',
      badge: 'Social Media',
      keywords: ['instagram', 'square', 'story', 'social']
    },
    {
      id: 'resize-facebook',
      name: 'Facebook Cover Resizer',
      description: 'Reframe layout grids automatically to standard page headers or posts.',
      category: 'resize',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>`,
      url: '/tools/resize-facebook/',
      badge: null,
      keywords: ['facebook', 'cover', 'post', 'dimensions']
    },
    {
      id: 'resize-twitter',
      name: 'Twitter Header Resizer',
      description: 'Resize assets exactly to 3:1 width aspect proportions for clean header displays.',
      category: 'resize',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>`,
      url: '/tools/resize-twitter/',
      badge: null,
      keywords: ['twitter', 'header', 'banner', 'tweet']
    },
    {
      id: 'resize-linkedin',
      name: 'LinkedIn Banner Resizer',
      description: 'Instantly prepare clean, crisp corporate wallpapers optimized for professional profiles.',
      category: 'resize',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>`,
      url: '/tools/resize-linkedin/',
      badge: null,
      keywords: ['linkedin', 'banner', 'profile', 'business']
    },

    // === EDIT CATEGORY (12) ===
    {
      id: 'image-cropper',
      name: 'Image Cropper',
      description: 'Trim outer borders and focus in on specific details with freehand bounds.',
      category: 'edit',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 1v17h17M1 6h17v17"/></svg>`,
      url: '/tools/crop-image/',
      badge: 'Popular',
      keywords: ['crop', 'clip', 'trim', 'aspect']
    },
    {
      id: 'image-rotator',
      name: 'Image Rotator',
      description: 'Rotate images 90, 180, 270 degrees or adjust fine alignment values scale.',
      category: 'edit',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>`,
      url: '/tools/rotate-image/',
      badge: null,
      keywords: ['rotate', 'angle', 'turn', 'degree']
    },
    {
      id: 'image-flipper',
      name: 'Image Flipper',
      description: 'Mirror images vertically or horizontally with simple visual button commands.',
      category: 'edit',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="2" x2="12" y2="22"/><path d="M20 12H12M4 12H12m4 4H12m8-8H12M8 16H12M4 8h8"/></svg>`,
      url: '/tools/flip-image/',
      badge: null,
      keywords: ['flip', 'mirror', 'invert', 'flipper']
    },
    {
      id: 'brightness-adjuster',
      name: 'Brightness Editor',
      description: 'Control overlay lighting layers and fix underexposed background areas.',
      category: 'edit',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
      url: '/tools/adjust-brightness/',
      badge: null,
      keywords: ['brightness', 'lighten', 'darken', 'exposure']
    },
    {
      id: 'contrast-adjuster',
      name: 'Contrast Adjuster',
      description: 'Strengthen distinction between highlight spots and dense black shadows.',
      category: 'edit',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 0 0 20z"/></svg>`,
      url: '/tools/adjust-contrast/',
      badge: null,
      keywords: ['contrast', 'color', 'adjust', 'visuals']
    },
    {
      id: 'image-sharpener',
      name: 'Image Sharpener',
      description: 'Run custom high-pass filters on canvas to recover blurred visual margins.',
      category: 'edit',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v18M3 12h18"/></svg>`,
      url: '/tools/sharpen-image/',
      badge: null,
      keywords: ['sharp', 'sharpen', 'blur', 'details']
    },
    {
      id: 'image-blur',
      name: 'Image Blur Tool',
      description: 'Apply soft box-blur or sophisticated Gaussian blur styles to target images.',
      category: 'edit',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="1"/></svg>`,
      url: '/tools/blur-image/',
      badge: null,
      keywords: ['blur', 'soften', 'gaussian', 'privacy']
    },
    {
      id: 'add-watermark',
      name: 'Add Watermark',
      description: 'Mark security copyright layers, digital stamps, or brand marks on pictures.',
      category: 'edit',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M14.31 8l5.74 9.94M9.69 8h11.48M7.38 12l5.74-9.94M9.69 16L3.95 6.06M14.31 16H2.83M16.62 12L10.88 21.94"/></svg>`,
      url: '/tools/add-watermark/',
      badge: 'Brand Protection',
      keywords: ['watermark', 'branding', 'secure', 'copyright']
    },
    {
      id: 'remove-background',
      name: 'Remove Background',
      description: 'Fully local auto edge contrast extraction to isolate background spaces.',
      category: 'edit',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M21 15l-5-5L5 21"/></svg>`,
      url: '/tools/remove-background/',
      badge: 'Advanced AI',
      keywords: ['bg', 'remove', 'transparent', 'background']
    },
    {
      id: 'color-picker',
      name: 'Image Color Picker',
      description: 'Extract hex, rgb, or hsl codes from individual source viewport pixels.',
      category: 'edit',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"/><path d="M12 18C15.3137 18 18 15.3137 18 12C18 8.68629 15.3137 6 12 6C8.68629 6 6 8.68629 6 12C6 15.3137 8.68629 18 12 18Z"/></svg>`,
      url: '/tools/color-picker/',
      badge: 'Designer',
      keywords: ['color', 'picker', 'hex', 'palette']
    },
    {
      id: 'grayscale-converter',
      name: 'Grayscale Converter',
      description: 'Eliminate color saturation layers for historical classic slate appearances.',
      category: 'edit',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"/></svg>`,
      url: '/tools/grayscale-converter/',
      badge: null,
      keywords: ['grayscale', 'mono', 'black', 'white']
    },
    {
      id: 'vintage-filter',
      name: 'Vintage Filter',
      description: 'Simulate high density grain noise and warm classic amber filters.',
      category: 'edit',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l-7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>`,
      url: '/tools/vintage-filter/',
      badge: null,
      keywords: ['vintage', 'filter', 'retro', 'grain']
    },

    // === UTILITY CATEGORY (17) ===
    {
      id: 'image-to-base64',
      name: 'Image to Base64',
      description: 'Encode image pixels securely into raw web-ready base64 string codes.',
      category: 'utility',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
      url: '/tools/image-to-base64/',
      badge: 'Dev Tool',
      keywords: ['base64', 'encode', 'string', 'code']
    },
    {
      id: 'base64-to-image',
      name: 'Base64 to Image',
      description: 'Decode raw base64 values back into responsive visible image sheets.',
      category: 'utility',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="21" y1="21" x2="9" y2="9"/><polyline points="10 21 21 21 21 10"/></svg>`,
      url: '/tools/base64-to-image/',
      badge: null,
      keywords: ['base64', 'decode', 'image', 'render']
    },
    {
      id: 'exif-viewer',
      name: 'EXIF Metadata Viewer',
      description: 'Inspect exact camera models, localized GPS coords, and capture dates.',
      category: 'utility',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
      url: '/tools/exif-viewer/',
      badge: null,
      keywords: ['exif', 'metadata', 'gps', 'camera']
    },
    {
      id: 'remove-exif',
      name: 'Remove EXIF Metadata',
      description: 'Wipe camera specs, geo locations, and personal profiles to secure privacy.',
      category: 'utility',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 6h-2a4 4 0 0 0-8 0H7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2z"/></svg>`,
      url: '/tools/remove-exif/',
      badge: 'Secure',
      keywords: ['exif', 'remove', 'privacy', 'clean']
    },
    {
      id: 'image-to-pdf',
      name: 'Image to PDF Converter',
      description: 'Compile multiple digital photos into standard document page PDF containers.',
      category: 'utility',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
      url: '/tools/image-to-pdf/',
      badge: 'Most Visited',
      keywords: ['pdf', 'document', 'convert', 'save']
    },
    {
      id: 'pdf-to-image',
      name: 'PDF to Image Converter',
      description: 'Export specific layout paper sheets from PDF documents to clean JPG shapes.',
      category: 'utility',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><polyline points="9 11 12 14 22 4"/></svg>`,
      url: '/tools/pdf-to-image/',
      badge: null,
      keywords: ['pdf', 'image', 'extract', 'pages']
    },
    {
      id: 'screenshot-to-jpg',
      name: 'Screenshot to JPG',
      description: 'Convert custom desktop displays or clips into compressed friendly JPEGs.',
      category: 'utility',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
      url: '/tools/screenshot-to-jpg/',
      badge: null,
      keywords: ['screenshot', 'jpg', 'convert', 'display']
    },
    {
      id: 'image-size-checker',
      name: 'Image Size Checker',
      description: 'Measure file byte weight, width margins, and dpi values before upload pools.',
      category: 'utility',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>`,
      url: '/tools/image-size-checker/',
      badge: null,
      keywords: ['size', 'measure', 'dimensions', 'resolution']
    },
    {
      id: 'dpi-changer',
      name: 'DPI Changer',
      description: 'Modify printer resolution coordinates (e.g. 300 DPI) for official documents.',
      category: 'utility',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="1"/></svg>`,
      url: '/tools/change-dpi/',
      badge: null,
      keywords: ['dpi', 'resolution', 'print', 'modify']
    },
    {
      id: 'favicon-generator',
      name: 'Favicon Generator',
      description: 'Convert logos to standard 16x16 or 32x32 multi-size .ICO files.',
      category: 'utility',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
      url: '/tools/favicon-generator/',
      badge: null,
      keywords: ['favicon', 'ico', 'icon', 'logo']
    },
    {
      id: 'passport-photo',
      name: 'Passport Photo Maker',
      description: 'Crop selfies exactly into standard passport parameters (e.g. 2x2 inches).',
      category: 'utility',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="10" r="4"/><path d="M18 21a6 6 0 0 0-12 0"/></svg>`,
      url: '/tools/passport-photo-maker/',
      badge: 'Highly Requested',
      keywords: ['passport', 'photo', 'visa', 'crop']
    },
    {
      id: 'id-card-resizer',
      name: 'ID Card Resizer',
      description: 'Align document sheets safely to credit card dimensions for wallet cards.',
      category: 'utility',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="7" y1="8" x2="17" y2="8"/><line x1="7" y1="12" x2="13" y2="12"/></svg>`,
      url: '/tools/id-card-resizer/',
      badge: null,
      keywords: ['id', 'card', 'resizer', 'document']
    },
    {
      id: 'thumbnail-maker',
      name: 'YouTube Thumbnail Maker',
      description: 'Format graphic exports exactly to standard 1280x720 video guidelines.',
      category: 'utility',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>`,
      url: '/tools/thumbnail-maker/',
      badge: null,
      keywords: ['youtube', 'thumbnail', 'video', 'aspect']
    },
    {
      id: 'logo-maker',
      name: 'App Logo Generator',
      description: 'Design perfect rounded visual vector bounds for app stores icons lists.',
      category: 'utility',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>`,
      url: '/tools/logo-maker/',
      badge: null,
      keywords: ['logo', 'icon', 'badge', 'render']
    },
    {
      id: 'qr-generator',
      name: 'QR Code Generator',
      description: 'Compile local texts or link routes straight to readable visual QR patterns.',
      category: 'utility',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
      url: '/tools/qr-generator/',
      badge: 'Free',
      keywords: ['qr', 'code', 'link', 'generate']
    },
    {
      id: 'barcode-generator',
      name: 'Barcode Generator',
      description: 'Translate inventory numbers directly to standard Code 39 barcode strips.',
      category: 'utility',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="5" x2="3" y2="19"/><line x1="8" y1="5" x2="8" y2="19"/><line x1="12" y1="5" x2="12" y2="19"/><line x1="16" y1="5" x2="16" y2="19"/><line x1="21" y1="5" x2="21" y2="19"/></svg>`,
      url: '/tools/barcode-generator/',
      badge: null,
      keywords: ['barcode', 'inventory', 'code', 'upc']
    },
    {
      id: 'image-url-downloader',
      name: 'Image URL Downloader',
      description: 'Fetch and capture public web image links directly to lock safe locally.',
      category: 'utility',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>`,
      url: '/tools/image-url-downloader/',
      badge: null,
      keywords: ['url', 'download', 'fetch', 'save']
    }
  ];

  // === RENDER ENGINE ===

  function renderToolCard(tool) {
    const badgeHTML = tool.badge 
      ? `<span class="tool-badge" style="position: absolute; top: var(--space-4); right: var(--space-4); font-size: 0.75rem; background-color: var(--primary-light); color: var(--primary-dark); padding: 4px 10px; border-radius: var(--radius-badge); font-weight: var(--weight-semibold);">${tool.badge}</span>` 
      : '';
    
    return `
    <article class="tool-item-card" role="listitem" style="position: relative; display: flex; flex-direction: column; height: 100%;">
      <div class="tool-item-icon" style="width: 44px; height: 44px; border-radius: 8px; background-color: var(--primary-light); color: var(--primary-dark); display: flex; align-items: center; justify-content: center; margin-bottom: var(--space-2);">
        ${tool.icon}
      </div>
      <h3 class="tool-item-title" style="font-size: 1.125rem; font-weight: var(--weight-bold); margin-bottom: var(--space-1);">${tool.name}</h3>
      <p class="tool-item-desc" style="font-size: var(--font-small); color: var(--text-muted); line-height: 1.5; margin-bottom: var(--space-4); flex-grow: 1;">${tool.description}</p>
      ${badgeHTML}
      <a href="${tool.url}" class="tool-item-link" style="font-size: var(--font-small); font-weight: var(--weight-semibold); color: var(--primary); display: inline-flex; align-items: center; gap: 4px; text-decoration: none;">
        Open Tool
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width: 14px; height: 14px;"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
      </a>
    </article>
    `;
  }

  function renderToolsGrid(filterCategory = 'all') {
    const grid = document.getElementById('toolsGrid');
    if (!grid) return;

    grid.innerHTML = '';

    const filtered = filterCategory === 'all' 
      ? TOOLS_DATA 
      : TOOLS_DATA.filter(t => t.category === filterCategory);

    filtered.forEach(tool => {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = renderToolCard(tool).trim();
      grid.appendChild(wrapper.firstChild);
    });
  }

  window.filterTools = function (category, button) {
    if (button) {
      const tabs = button.closest('.tool-tabs').querySelectorAll('.tool-tab');
      tabs.forEach(tab => tab.classList.remove('active'));
      button.classList.add('active');
    }

    renderToolsGrid(category);

    // Smooth scroll on mobile sizing if needed
    if (window.innerWidth <= 768) {
      const grid = document.getElementById('toolsGrid');
      if (grid) {
        grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  // === SMART SUGGEST ALGORITHM ===

  const SmartSuggest = {
    // Shuffler helper
    shuffle(array) {
      for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
      }
      return array;
    },

    getSuggestions(currentToolId, count = 5) {
      // Find current reference if possible (checks ID or matching URL segment)
      const currentTool = TOOLS_DATA.find(t => t.id === currentToolId || t.url.includes('/' + currentToolId + '/'));
      const activeId = currentTool ? currentTool.id : currentToolId;
      
      const scored = TOOLS_DATA
        .filter(t => t.id !== activeId) // Exclude current tool
        .map(t => {
          let score = 0;
          
          if (currentTool) {
            // Check same category
            if (t.category === currentTool.category) {
              score += 3.0;
            }
            
            // Check keyword overlaps
            const overlap = t.keywords.filter(keyword => currentTool.keywords.includes(keyword));
            score += overlap.length * 1.5;
          }
          
          // Introduce tiny randomization factor (0 to 0.3) to yield varying outcomes each load
          score += Math.random() * 0.3;
          
          return { tool: t, score };
        });

      // Sort by descending score
      scored.sort((a, b) => b.score - a.score);

      // Extract top candidates (double the requested count for randomized pools)
      const topCandidates = scored.slice(0, count * 2).map(item => item.tool);
      
      // Shuffle candidates and slice exact requested amount
      return this.shuffle(topCandidates).slice(0, count);
    },

    renderSuggestedTools(currentToolId) {
      const grid = document.querySelector('.suggested-grid');
      if (!grid) return;

      grid.innerHTML = '';
      const suggestions = this.getSuggestions(currentToolId, 5);

      suggestions.forEach(tool => {
        const link = document.createElement('a');
        link.href = tool.url;
        link.className = 'suggested-card-link';
        link.style.textDecoration = 'none';
        
        link.innerHTML = `
          <div class="suggested-card" style="display: flex; flex-direction: column; gap: var(--space-2); height: 100%;">
            <div class="card-icon" style="width: 40px; height: 40px; border-radius: 8px; background-color: var(--primary-light); color: var(--primary-dark); display: flex; align-items: center; justify-content: center;">
              ${tool.icon}
            </div>
            <h4 class="suggested-card-title" style="font-weight: var(--weight-semibold); font-size: var(--font-small); color: var(--text-dark); margin: 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.4;">${tool.name}</h4>
          </div>
        `;
        grid.appendChild(link);
      });
    }
  };

  // Expose system globally
  window.TOOLS_CATALOG = {
    DATA: TOOLS_DATA,
    renderToolsGrid,
    SmartSuggest
  };

  // Initializer callback
  function initTools() {
    renderToolsGrid('all');

    // If we are on a specific tool page, automatically run SmartSuggest rendering base of URL pattern
    const match = window.location.pathname.match(/\/tools\/([^\/]+)\//);
    if (match && match[1]) {
      SmartSuggest.renderSuggestedTools(match[1]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTools);
  } else {
    initTools();
  }

})();
