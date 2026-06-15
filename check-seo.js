const fs = require('fs');
const path = require('path');

const baseDir = path.join(process.cwd(), 'imagecon');

function getAllHtmlFiles(dir, files = []) {
  const items = fs.readdirSync(dir);
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      getAllHtmlFiles(fullPath, files);
    } else if (item.endsWith('.html')) {
      files.push(fullPath);
    }
  }
  return files;
}

const htmlFiles = getAllHtmlFiles(baseDir);

console.log(`Found ${htmlFiles.length} HTML files.`);

const report = [];

for (const file of htmlFiles) {
  const relativePath = path.relative(baseDir, file);
  const content = fs.readFileSync(file, 'utf8');
  
  const fileIssues = [];
  
  // 1. Title check
  const titleMatch = content.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : null;
  if (!title) {
    fileIssues.push('Title missing or empty');
  } else if (title.length < 10) {
    fileIssues.push(`Title is very short: "${title}" (${title.length} chars)`);
  }
  
  // 2. Meta description check
  const descMatch = content.match(/<meta\s+name="description"\s+content="([^"]*?)"/i) ||
                    content.match(/<meta\s+content="([^"]*?)"\s+name="description"/i);
  const description = descMatch ? descMatch[1].trim() : null;
  if (!description) {
    fileIssues.push('Meta description missing');
  } else if (description.length > 155) {
    fileIssues.push(`Meta description is long: ${description.length} chars (suggest max 155)`);
  }
  
  // 3. Canonical link check
  const canonicalMatch = content.match(/<link[^>]*?rel="canonical"[^>]*?href="([^"]*?)"/i) ||
                        content.match(/<link[^>]*?href="([^"]*?)"[^>]*?rel="canonical"/i);
  const canonical = canonicalMatch ? canonicalMatch[1].trim() : null;
  if (!canonical) {
    fileIssues.push('Canonical link missing');
  }
  
  // 4. Open Graph check
  const ogTitle = content.includes('property="og:title"') || content.includes("property='og:title'");
  const ogDesc = content.includes('property="og:description"') || content.includes("property='og:description'");
  const ogImage = content.includes('property="og:image"') || content.includes("property='og:image'");
  const ogUrl = content.includes('property="og:url"') || content.includes("property='og:url'");
  const ogType = content.includes('property="og:type"') || content.includes("property='og:type'");
  
  if (!ogTitle) fileIssues.push('og:title missing');
  if (!ogDesc) fileIssues.push('og:description missing');
  if (!ogImage) fileIssues.push('og:image missing');
  if (!ogUrl) fileIssues.push('og:url missing');
  if (!ogType) fileIssues.push('og:type missing');
  
  // 5. Twitter Card check
  const twCard = content.includes('name="twitter:card"') || content.includes("name='twitter:card'");
  const twTitle = content.includes('name="twitter:title"') || content.includes("name='twitter:title'");
  const twDesc = content.includes('name="twitter:description"') || content.includes("name='twitter:description'");
  const twImage = content.includes('name="twitter:image"') || content.includes("name='twitter:image'");
  
  if (!twCard) fileIssues.push('twitter:card missing');
  if (!twTitle) fileIssues.push('twitter:title missing');
  if (!twDesc) fileIssues.push('twitter:description missing');
  if (!twImage) fileIssues.push('twitter:image missing');
  
  // 6. JSON-LD check
  const jsonLdCount = (content.match(/type="application\/ld\+json"/g) || []).length;
  if (jsonLdCount === 0) {
    fileIssues.push('JSON-LD schema is completely missing');
  }
  
  // 7. Breadcrumb check
  const isHomepage = relativePath === 'index.html';
  if (!isHomepage) {
    const hasBreadcrumbNav = content.includes('class="breadcrumb') || content.includes('class="breadcrumbs') || content.includes('aria-label="Breadcrumb"') || content.includes('aria-label="breadcrumb"');
    if (!hasBreadcrumbNav) {
      fileIssues.push('HTML Breadcrumb navigation missing');
    }
    const hasBreadcrumbJsonLd = content.includes('"@type": "BreadcrumbList"');
    if (!hasBreadcrumbJsonLd) {
      fileIssues.push('Breadcrumb JSON-LD schema missing');
    }
  }
  
  // 8. Image alts check
  const imgTags = content.match(/<img[^>]*>/gi) || [];
  const missingAlts = [];
  for (const img of imgTags) {
    const altMatch = img.match(/alt="([^"]*)"/i);
    if (!altMatch || !altMatch[1].trim()) {
      missingAlts.push(img);
    }
  }
  if (missingAlts.length > 0) {
    fileIssues.push(`Missing 'alt' attribute on ${missingAlts.length} image(s): ${missingAlts.join(', ')}`);
  }
  
  // Performance Check
  // 9. Scripts validation
  const scriptTags = content.match(/<script[^>]*src=[^>]*>/gi) || [];
  const scriptsWithoutDefer = [];
  for (const script of scriptTags) {
    if (!script.includes('defer') && !script.includes('type="module"') && !script.includes('async')) {
      scriptsWithoutDefer.push(script);
    }
  }
  if (scriptsWithoutDefer.length > 0) {
    fileIssues.push(`Core performance alert: ${scriptsWithoutDefer.length} external <script> tags lack 'defer' attribute: ${scriptsWithoutDefer.join(', ')}`);
  }
  
  // 10. Preconnect validation
  const hasPreconnect = content.includes('rel="preconnect"') || content.includes("rel='preconnect'");
  if (!hasPreconnect && content.includes('fonts.googleapis.com')) {
    fileIssues.push('Fonts preconnect missing');
  }
  
  // 11. Images width/height check
  const missingDimensions = [];
  for (const img of imgTags) {
    const hasWidth = img.match(/width="[^"]*"/i) || img.match(/width=\d+/i);
    const hasHeight = img.match(/height="[^"]*"/i) || img.match(/height=\d+/i);
    if (!hasWidth || !hasHeight) {
      missingDimensions.push(img);
    }
  }
  if (missingDimensions.length > 0) {
    fileIssues.push(`Performance alert: ${missingDimensions.length} image(s) missing width/height attributes: ${missingDimensions.join(', ')}`);
  }

  report.push({
    file: relativePath,
    title,
    issues: fileIssues
  });
}

console.log("\n=================== SEO AUDIT REPORT ===================\n");
let totalIssues = 0;
for (const item of report) {
  if (item.issues.length > 0) {
    console.log(`[FILE] ${item.file}`);
    console.log(`  Title: ${item.title}`);
    item.issues.forEach(issue => console.log(`  - ${issue}`));
    console.log('');
    totalIssues += item.issues.length;
  }
}
console.log(`Completed audit. Total issues across all HTML files: ${totalIssues}`);
