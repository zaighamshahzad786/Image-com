const fs = require('fs');
const path = require('path');

const tools = [
  {
    name: 'Brightness Editor',
    slug: 'adjust-brightness',
    title: 'Free Brightness Editor — Adjust Image Lighting Online | imagecon',
    desc: 'Free online brightness and exposure editor. Tonal contrast adjustment 100% client side.'
  },
  {
    name: 'Image Cropper',
    slug: 'crop-image',
    title: 'Free Image Cropper — Custom Aspect Ratio Trimming Tool | imagecon',
    desc: 'Free online image cropping tool. Select from popular aspect ratios like 1:1, 16:9, and 4:3.'
  },
  {
    name: 'Image Flipper',
    slug: 'flip-image',
    title: 'Free Image Flipper — Mirror and Flip Image Online | imagecon',
    desc: 'Free online image mirroring and flipping tool. Refactor horizontal or vertical orientations.'
  },
  {
    name: 'HEIC to JPG',
    slug: 'heic-to-jpg',
    title: 'Free HEIC to JPG Converter — Convert iPhone Photos Locally | imagecon',
    desc: 'Free online HEIC to JPG image converter. 100% private locally on your computer.'
  },
  {
    name: 'Image Compressor',
    slug: 'image-compressor',
    title: 'Free Image Compressor — Compress JPG PNG WebP to Any KB | imagecon',
    desc: 'Compress JPG, PNG, and WebP images to any target size like 20KB, 50KB, or 100KB online for free. 100% private in-browser compression.'
  },
  {
    name: 'Image Resizer',
    slug: 'image-resizer',
    title: 'Free Image Resizer — Resize JPG PNG WebP Online to Any Dimension | imagecon',
    desc: 'Resize JPG, PNG, and WebP images online to custom dimensions or pixel values for free. 100% private.'
  },
  {
    name: 'JPG to PNG',
    slug: 'jpg-to-png',
    title: 'Free JPG to PNG Converter — Lossless Transparent Image Export | imagecon',
    desc: 'Convert JPG images to PNG format with full lossless transparency. 100% private, local browser-based converter.'
  },
  {
    name: 'PNG to JPG',
    slug: 'png-to-jpg',
    title: 'Free PNG to JPG Converter — Flatten Transparency with Quality Control | imagecon',
    desc: 'Convert transparent PNG images to high-quality JPG format online. Customize background color and compression. 100% secure.'
  },
  {
    name: 'Remove Background',
    slug: 'remove-background',
    title: 'Free Local Background Remover — Remove Image Backgrounds Online | imagecon',
    desc: 'Remove background from images locally in your browser for free. Safe, fast, 100% private image background remover.'
  },
  {
    name: 'Image Rotator',
    slug: 'rotate-image',
    title: 'Free Image Rotator — Rotate Image Degrees Online | imagecon',
    desc: 'Free online image rotating tool. Adjust alignment angles and fine degree turn values.'
  },
  {
    name: 'WebP Converter',
    slug: 'webp-converter',
    title: 'Free WebP Converter — Convert JPG, PNG, HEIC to WebP Format | imagecon',
    desc: 'Convert JPG, PNG, and HEIC images to modern WebP format online. Secure, client-side conversion for speed and privacy.'
  }
];

const baseDir = path.join(process.cwd(), 'imagecon', 'tools');

for (const t of tools) {
  const file = path.join(baseDir, t.slug, 'index.html');
  if (fs.existsSync(file)) {
    console.log(`Processing tool: ${t.slug}`);
    let content = fs.readFileSync(file, 'utf8');
    
    // 1. Description Optimization
    content = content.replace(/<meta\s+name="description"\s+content="[^"]*?"/i, `<meta name="description" content="${t.desc}"`);
    content = content.replace(/<meta\s+content="[^"]*?"\s+name="description"/i, `<meta name="description" content="${t.desc}"`);
    
    // 2. Canonical injection
    if (!content.includes('rel="canonical"') && !content.includes("rel='canonical'")) {
      content = content.replace(/<\/title>/i, m => `${m}\n  <link rel="canonical" href="https://imagecon.vercel.app/tools/${t.slug}/">`);
    } else {
      content = content.replace(/<link\s+rel="canonical"\s+href="[^"]*?"/i, `<link rel="canonical" href="https://imagecon.vercel.app/tools/${t.slug}/">`);
      content = content.replace(/<link\s+href="[^"]*?"\s+rel="canonical"/i, `<link rel="canonical" href="https://imagecon.vercel.app/tools/${t.slug}/">`);
    }
    
    // 3. Twitter Cards injection
    const twCard = `
  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${t.title}">
  <meta name="twitter:description" content="${t.desc}">
  <meta name="twitter:image" content="https://imagecon.vercel.app/og-image.png">`;
    if (!content.includes('name="twitter:card"')) {
      content = content.replace('</head>', `${twCard}\n</head>`);
    }
    
    // 4. Breadcrumb HTML injection
    if (!content.includes('aria-label="Breadcrumb"')) {
      content = content.replace('<main>', `<main>
    <!-- Breadcrumb HTML -->
    <nav aria-label="Breadcrumb" style="padding: var(--space-4) 0; border-bottom: 1px solid var(--border); background-color: var(--bg-light);">
      <div class="container" style="max-width: 900px; margin: 0 auto; padding: 0 var(--space-4); display: flex; gap: var(--space-2); align-items: center; font-size: 0.875rem; color: var(--text-muted); justify-content: flex-start;">
        <a href="/" style="color: var(--primary); text-decoration: none; transition: color 0.15s ease;">Home</a>
        <span style="color: var(--border); font-size: 0.75rem;">/</span>
        <span style="color: var(--text-dark); font-weight: var(--weight-medium);">${t.name}</span>
      </div>
    </nav>`);
    }

    // 5. Image placeholders for performance audit (width and height)
    // Add default width/height to sandbox/preview images if missing
    content = content.replace(/<img([^>]*)id="([a-zA-Z0-9_-]+)"([^>]*)>/gi, (match, p1, id, p2) => {
      if (!match.includes('width=') && !match.includes('width="')) {
        return `<img${p1}id="${id}"${p2} width="800" height="500">`;
      }
      return match;
    });

    fs.writeFileSync(file, content, 'utf8');
    console.log(`  -> Successfully updated tags, breadcrumbs, descriptions, and img tags.`);
  } else {
    console.log(`Tool directory not found: ${t.slug}`);
  }
}

console.log("All tool pages successfully processed!");
