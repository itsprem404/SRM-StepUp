const fs = require('fs');
const path = require('path');
const { PDFParse } = require('pdf-parse');
const mammoth = require('mammoth');
const AdmZip = require('adm-zip');

const DEFAULT_RESOURCE_ROOT = path.resolve(__dirname, '../../Data Structures and Algorithm');
const DEFAULT_OUTPUT_DIR = path.resolve(__dirname, '../data');

// Maintain backwards-compatible export name
const RESOURCE_ROOT = DEFAULT_RESOURCE_ROOT;

function decodeXmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

async function extractPptxText(filePath) {
  try {
    const zip = new AdmZip(filePath);
    const slideEntries = zip
      .getEntries()
      .filter((e) => /^ppt\/slides\/slide\d+\.xml$/i.test(e.entryName))
      .sort((a, b) => {
        const na = parseInt(a.entryName.match(/\d+/)[0], 10);
        const nb = parseInt(b.entryName.match(/\d+/)[0], 10);
        return na - nb;
      });

    const slides = [];
    for (const entry of slideEntries) {
      const xml = entry.getData().toString('utf8');
      const matches = [...xml.matchAll(/<a:t(?:\s[^>]*)?>([^<]*)<\/a:t>/g)].map((m) =>
        decodeXmlEntities(m[1]).trim()
      );
      const text = matches.filter(Boolean).join(' ');
      if (text) slides.push(text);
    }
    return {
      status: slides.length > 0 ? 'extracted' : 'empty',
      pagesOrSlides: slideEntries.length,
      text: slides.join('\n\n'),
    };
  } catch (err) {
    return { status: 'error', error: err.message, text: '' };
  }
}

async function extractDocxText(filePath) {
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    const text = (result.value || '').trim();
    return {
      status: text.length > 0 ? 'extracted' : 'empty',
      pagesOrSlides: 1,
      text,
    };
  } catch (err) {
    return { status: 'error', error: err.message, text: '' };
  }
}

async function extractPdfText(filePath) {
  let parser;
  try {
    const buffer = fs.readFileSync(filePath);
    parser = new PDFParse({ data: buffer });
    const info = await parser.getText();
    const text = (info.text || '').replace(/\s+\n/g, '\n').trim();
    const pages = info.total || 0;
    const isScanned = text.length < 80;
    return {
      status: isScanned ? 'scanned-image' : 'extracted',
      pagesOrSlides: pages,
      text,
    };
  } catch (err) {
    return { status: 'error', error: err.message, text: '' };
  } finally {
    if (parser && typeof parser.destroy === 'function') {
      await parser.destroy().catch(() => {});
    }
  }
}

function classifyCategory(relPath) {
  const parts = relPath.split(path.sep);
  if (parts.length === 1) return 'Overview & Core';
  return parts[0];
}

function walkFiles(dir, baseDir = dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, baseDir));
    } else {
      results.push({ full, rel: path.relative(baseDir, full) });
    }
  }
  return results;
}

async function runExtraction({
  skipTextbooks = true,
  resourceRoot = DEFAULT_RESOURCE_ROOT,
  outputDir = DEFAULT_OUTPUT_DIR,
} = {}) {
  if (!fs.existsSync(resourceRoot)) {
    throw new Error(`Resource directory not found: ${resourceRoot}`);
  }

  const allFiles = walkFiles(resourceRoot);
  const extracted = [];

  for (const { full, rel } of allFiles) {
    const ext = path.extname(rel).toLowerCase();
    const stat = fs.statSync(full);
    const category = classifyCategory(rel);
    const item = {
      id: rel.replace(/\\/g, '/'),
      name: path.basename(rel),
      relativePath: rel.replace(/\\/g, '/'),
      category,
      ext: ext.replace('.', ''),
      sizeBytes: stat.size,
      status: 'indexed',
      pagesOrSlides: 0,
      excerpt: '',
      charCount: 0,
    };

    if (skipTextbooks && category === 'Textbook') {
      item.status = 'reference-book';
      extracted.push(item);
      continue;
    }

    let res = null;
    if (ext === '.pdf') {
      res = await extractPdfText(full);
    } else if (ext === '.pptx') {
      res = await extractPptxText(full);
    } else if (ext === '.docx') {
      res = await extractDocxText(full);
    } else if (ext === '.jpg' || ext === '.jpeg' || ext === '.png') {
      res = { status: 'image-scan', pagesOrSlides: 1, text: '' };
    }

    if (res) {
      item.status = res.status;
      item.pagesOrSlides = res.pagesOrSlides || 0;
      item.charCount = (res.text || '').length;
      item.excerpt = (res.text || '').slice(0, 600);
      item.fullText = res.text || '';
    }

    extracted.push(item);
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    resourceRoot,
    totalFiles: extracted.length,
    byCategory: extracted.reduce((acc, f) => {
      acc[f.category] = (acc[f.category] || 0) + 1;
      return acc;
    }, {}),
    byStatus: extracted.reduce((acc, f) => {
      acc[f.status] = (acc[f.status] || 0) + 1;
      return acc;
    }, {}),
    files: extracted.map(({ fullText, ...meta }) => meta),
  };

  const outputPath = path.join(outputDir, 'extractedResources.json');
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(summary, null, 2));

  // Save full extracted text separately so the main summary stays fast to read
  const fullTextPath = path.join(outputDir, 'extractedTexts.json');
  const textMap = {};
  for (const f of extracted) {
    if (f.fullText) textMap[f.id] = f.fullText;
  }
  fs.writeFileSync(fullTextPath, JSON.stringify(textMap, null, 2));

  return summary;
}

if (require.main === module) {
  runExtraction()
    .then((summary) => {
      console.log(JSON.stringify({
        totalFiles: summary.totalFiles,
        byCategory: summary.byCategory,
        byStatus: summary.byStatus,
      }, null, 2));
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { runExtraction, RESOURCE_ROOT };
