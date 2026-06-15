const fs = require('fs');
const path = require('path');

const articlesDir = path.join(process.cwd(), 'imagecon', 'articles');

const replacements = {
  'how-to-compress-images': [
    {
      phrase: 'image compression',
      replacement: '<a href="/tools/image-compressor/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">image compressor</a>'
    },
    {
      phrase: 'WebP formats',
      replacement: '<a href="/tools/webp-converter/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">WebP format converters</a>'
    }
  ],
  'jpg-vs-png-vs-webp': [
    {
      phrase: 'convert files to transparent formats',
      replacement: '<a href="/tools/jpg-to-png/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">convert files to transparent PNG with our JPG to PNG tool</a>'
    },
    {
      phrase: 'convert images locally',
      replacement: '<a href="/tools/png-to-jpg/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">convert images locally using our PNG to JPG converter</a>'
    }
  ],
  'resize-images-for-instagram': [
    {
      phrase: 'image resizer',
      replacement: '<a href="/tools/image-resizer/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">image resizer</a>'
    },
    {
      phrase: 'cropping',
      replacement: '<a href="/tools/crop-image/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">image cropper</a>'
    }
  ],
  'what-is-webp-format': [
    {
      phrase: 'convert images to WebP',
      replacement: '<a href="/tools/webp-converter/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">convert images to WebP</a>'
    },
    {
      phrase: 'image compressor',
      replacement: '<a href="/tools/image-compressor/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">image compressor</a>'
    }
  ],
  'passport-photo-guide': [
    {
      phrase: 'cropping tools',
      replacement: '<a href="/tools/crop-image/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">cropping tools</a>'
    },
    {
      phrase: 'resizing solutions',
      replacement: '<a href="/tools/image-resizer/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">image resizer tools</a>'
    }
  ],
  'image-seo-guide': [
    {
      phrase: 'compressing images',
      replacement: '<a href="/tools/image-compressor/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">compressing images</a>'
    },
    {
      phrase: 'WebP format',
      replacement: '<a href="/tools/webp-converter/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">WebP formats</a>'
    }
  ],
  'remove-background-free': [
    {
      phrase: 'remove backgrounds',
      replacement: '<a href="/tools/remove-background/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">remove backgrounds</a>'
    },
    {
      phrase: 'PNG to JPG',
      replacement: '<a href="/tools/png-to-jpg/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">PNG to JPG</a>'
    }
  ],
  'best-image-compressors': [
    {
      phrase: 'image compressor',
      replacement: '<a href="/tools/image-compressor/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">image compressor</a>'
    },
    {
      phrase: 'WebP conversion',
      replacement: '<a href="/tools/webp-converter/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">WebP conversion</a>'
    }
  ],
  'heic-to-jpg-guide': [
    {
      phrase: 'HEIC to JPG converter',
      replacement: '<a href="/tools/heic-to-jpg/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">HEIC to JPG converter</a>'
    },
    {
      phrase: 'compress images',
      replacement: '<a href="/tools/image-compressor/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">compress images</a>'
    }
  ],
  'lossy-vs-lossless': [
    {
      phrase: 'image compressor',
      replacement: '<a href="/tools/image-compressor/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">image compressor</a>'
    },
    {
      phrase: 'convert PNG to JPG',
      replacement: '<a href="/tools/png-to-jpg/" style="color: var(--primary); font-weight: var(--weight-semibold); text-decoration: underline;">convert PNG to JPG</a>'
    }
  ]
};

const items = fs.readdirSync(articlesDir);

for (const item of items) {
  const articlePath = path.join(articlesDir, item, 'index.html');
  if (fs.existsSync(articlePath)) {
    let content = fs.readFileSync(articlePath, 'utf8');
    const articleReplacements = replacements[item];
    
    if (articleReplacements) {
      console.log(`Processing article: ${item}`);
      let madeChanges = false;
      for (const rep of articleReplacements) {
        if (content.includes(rep.phrase) && !content.includes(`href="/tools/`)) {
          // Replace only the first occurrence of raw phrase
          content = content.replace(rep.phrase, rep.replacement);
          madeChanges = true;
          console.log(`  -> Injected link for "${rep.phrase}"`);
        }
      }
      if (madeChanges) {
        fs.writeFileSync(articlePath, content, 'utf8');
      }
    }
  }
}

console.log("Article-to-tool link injection processed successfully.");
