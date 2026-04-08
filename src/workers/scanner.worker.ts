
/**
 * Scanner WebWorker for off-main-thread image processing.
 * Handles performance-intensive CV tasks: pHash, Homography, and Corner Detection.
 */

self.onmessage = async (e: MessageEvent) => {
  const { type, imageData, params } = e.data;

  try {
    switch (type) {
      case 'calculatePhash': {
        const phash = await calculatePhash(imageData);
        self.postMessage({ type: 'phashResult', result: phash });
        break;
      }
      case 'rectifyHomography': {
        const rectified = await rectifyHomography(imageData);
        self.postMessage({ type: 'rectifyResult', result: rectified });
        break;
      }
      case 'findCorners': {
        const corners = await findCorners(imageData);
        self.postMessage({ type: 'cornersResult', result: corners });
        break;
      }
      case 'analyzeImage': {
        const stats = await analyzeImage(imageData);
        self.postMessage({ type: 'analyzeResult', result: stats });
        break;
      }
      case 'detectGlint': {
        const glint = await detectGlint(imageData);
        self.postMessage({ type: 'glintResult', result: glint });
        break;
      }
      default:
        console.warn(`[ScannerWorker] Unknown message type: ${type}`);
    }
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    self.postMessage({ type: 'error', error });
  }
};

let lastFrameData: Uint8ClampedArray | null = null;

async function detectGlint(bitmap: ImageBitmap): Promise<number> {
  const canvas = new OffscreenCanvas(100, 100);
  const ctx = canvas.getContext('2d');
  if (!ctx) return 0;
  ctx.drawImage(bitmap, 0, 0, 100, 100);
  const { data } = ctx.getImageData(0, 0, 100, 100);
  
  if (!lastFrameData) {
    lastFrameData = data;
    return 0;
  }

  let glintPixels = 0;
  // Compare high-intensity changes across frames (classic glint detection)
  for (let i = 0; i < data.length; i += 4) {
    const val = (data[i] + data[i+1] + data[i+2]) / 3;
    const prevVal = (lastFrameData[i] + lastFrameData[i+1] + lastFrameData[i+2]) / 3;
    if (val > 220 && Math.abs(val - prevVal) > 40) {
      glintPixels++;
    }
  }
  
  lastFrameData = data;
  return (glintPixels / 10000) * 100;
}

interface ImageStats {
  brightness: number;
  glare: number;
  blur: number;
}

interface Point {
  x: number;
  y: number;
}

async function analyzeImage(bitmap: ImageBitmap): Promise<ImageStats> {
  const canvas = new OffscreenCanvas(128, 128);
  const ctx = canvas.getContext('2d');
  if (!ctx) return { brightness: 0, blur: 0, glare: 0 };

  ctx.drawImage(bitmap, 0, 0, 128, 128);
  const { data } = ctx.getImageData(0, 0, 128, 128);

  let brightness = 0;
  let glareCount = 0;
  let laplacianSum = 0;
  
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i+1], b = data[i+2];
    const avg = (r + g + b) / 3;
    brightness += avg;
    if (avg > 250) glareCount++;
  }

  // Simplified Laplacian variance for blur detection
  const dim = 128;
  for (let y = 1; y < dim - 1; y++) {
    for (let x = 1; x < dim - 1; x++) {
      const idx = (y * dim + x) * 4;
      const v = (data[idx] + data[idx+1] + data[idx+2]) / 3;
      const l = (data[idx-4] + data[idx-3] + data[idx-2]) / 3;
      const r = (data[idx+4] + data[idx+5] + data[idx+6]) / 3;
      const u = (data[idx-dim*4] + data[idx-dim*4+1] + data[idx-dim*4+2]) / 3;
      const d = (data[idx+dim*4] + data[idx+dim*4+1] + data[idx+dim*4+2]) / 3;
      laplacianSum += Math.abs(4 * v - l - r - u - d);
    }
  }

  return {
    brightness: brightness / (dim * dim),
    glare: (glareCount / (dim * dim)) * 100,
    blur: laplacianSum / (dim * dim)
  };
}

async function calculatePhash(bitmap: ImageBitmap): Promise<string> {
  const canvas = new OffscreenCanvas(32, 32);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error("Could not get OffscreenCanvas context");

  ctx.drawImage(bitmap, 0, 0, 32, 32);
  const imageData = ctx.getImageData(0, 0, 32, 32);
  const data = imageData.data;
  
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    total += (data[i] + data[i + 1] + data[i + 2]) / 3;
  }

  const average = total / (32 * 32);
  let hash = "";
  for (let i = 0; i < data.length; i += 4) {
    const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
    hash += avg >= average ? "1" : "0";
  }
  return hash;
}

async function findCorners(bitmap: ImageBitmap): Promise<Point[] | null> {
  const size = 100;
  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.drawImage(bitmap, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);
  
  let tl={x:size,y:size}, tr={x:0,y:size}, br={x:0,y:0}, bl={x:size,y:0};
  let found = 0;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const r = data[idx], g = data[idx+1], b = data[idx+2];
      const brightness = (r+g+b)/3;
      
      const rightIdx = idx + 4;
      const downIdx = idx + size * 4;
      if (rightIdx < data.length && downIdx < data.length) {
        const rb = (data[rightIdx] + data[rightIdx+1] + data[rightIdx+2])/3;
        const db = (data[downIdx] + data[downIdx+1] + data[downIdx+2])/3;
        if (Math.abs(brightness - rb) > 40 || Math.abs(brightness - db) > 40) {
          if (x + y < tl.x + tl.y) tl = {x, y};
          if (x - y > tr.x - tr.y) tr = {x, y};
          if (x + y > br.x + br.y) br = {x, y};
          if (y - x > bl.y - bl.x) bl = {x, y};
          found++;
        }
      }
    }
  }

  if (found < 100) return null;
  return [
    {x: tl.x/size, y: tl.y/size},
    {x: tr.x/size, y: tr.y/size},
    {x: br.x/size, y: br.y/size},
    {x: bl.x/size, y: bl.y/size}
  ];
}

async function rectifyHomography(bitmap: ImageBitmap): Promise<ImageBitmap | null> {
  const corners = await findCorners(bitmap);
  if (!corners) return null;

  const canvas = new OffscreenCanvas(500, 700);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const drawTriangle = (p0: Point, p1: Point, p2: Point, t0: Point, t1: Point, t2: Point) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(t0.x, t0.y);
    ctx.lineTo(t1.x, t1.y);
    ctx.lineTo(t2.x, t2.y);
    ctx.closePath();
    ctx.clip();

    const denom = (p0.x * (p2.y - p1.y) + p1.x * (p0.y - p2.y) + p2.x * (p1.y - p0.y));
    if (Math.abs(denom) < 0.0001) return;

    const m11 = (t0.x * (p2.y - p1.y) + t1.x * (p0.y - p2.y) + t2.x * (p1.y - p0.y)) / denom;
    const m12 = (t0.x * (p1.x - p2.x) + t1.x * (p2.x - p0.x) + t2.x * (p0.x - p1.x)) / denom;
    const m13 = (t0.x * (p1.y * p2.x - p1.x * p2.y) + t1.x * (p0.x * p2.y - p0.y * p2.x) + t2.x * (p0.y * p1.x - p0.x * p1.y)) / denom;
    const m21 = (t0.y * (p2.y - p1.y) + t1.y * (p0.y - p2.y) + t2.y * (p1.y - p0.y)) / denom;
    const m22 = (t0.y * (p1.x - p2.x) + t1.y * (p2.x - p0.x) + t2.y * (p0.x - p1.x)) / denom;
    const m23 = (t0.y * (p1.y * p2.x - p1.x * p2.y) + t1.y * (p0.x * p2.y - p0.y * p2.x) + t2.y * (p0.y * p1.x - p0.x * p1.y)) / denom;

    ctx.setTransform(m11, m21, m12, m22, m13, m23);
    ctx.drawImage(bitmap, 0, 0);
    ctx.restore();
  };

  const [tl, tr, br, bl] = corners.map((c: Point) => ({x: c.x * bitmap.width, y: c.y * bitmap.height}));
  const [d_tl, d_tr, d_br, d_bl] = [
    {x:0, y:0}, {x:500, y:0}, {x:500, y:700}, {x:0, y:700}
  ];

  drawTriangle(tl, tr, bl, d_tl, d_tr, d_bl);
  drawTriangle(br, tr, bl, d_br, d_tr, d_bl);

  return canvas.transferToImageBitmap();
}
