import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Helper to get matching file path from the imagecon directory
function getFilePath(slugs: string[] | undefined): string | null {
  const baseDir = path.join(process.cwd(), 'imagecon');
  
  // Resolve the URL path
  let relativePath = slugs ? slugs.join('/') : '';
  
  // If the path ends without a file extension (like a folder) or is empty, look for index.html
  let targetPath = path.join(baseDir, relativePath);
  
  try {
    const stat = fs.statSync(targetPath);
    if (stat.isDirectory()) {
      targetPath = path.join(targetPath, 'index.html');
    }
  } catch (e) {
    // If the exact path check fails, try appending '.html' or '/index.html'
    if (!path.extname(relativePath)) {
      const htmlPath = targetPath + '.html';
      if (fs.existsSync(htmlPath)) {
        return htmlPath;
      }
      const folderIndexPath = path.join(targetPath, 'index.html');
      if (fs.existsSync(folderIndexPath)) {
        return folderIndexPath;
      }
    }
  }

  if (fs.existsSync(targetPath) && fs.statSync(targetPath).isFile()) {
    return targetPath;
  }
  
  return null;
}

// Map common file extensions to MIME types
const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

async function handleRequest(
  req: NextRequest,
  props: { params: Promise<{ slug?: string[] }> }
) {
  const { slug } = await props.params;
  const filePath = getFilePath(slug);

  if (!filePath) {
    return new NextResponse('Page or File Not Found', { status: 404 });
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  const fileBuffer = fs.readFileSync(filePath);

  return new NextResponse(fileBuffer, {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      // Security headers requested in guidelines
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    },
  });
}

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ slug?: string[] }> }
) {
  return handleRequest(req, props);
}

export async function HEAD(
  req: NextRequest,
  props: { params: Promise<{ slug?: string[] }> }
) {
  return handleRequest(req, props);
}
