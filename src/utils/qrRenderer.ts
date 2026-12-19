import QRCodeStyling, { type Options } from 'qr-code-styling';
import JSZip from 'jszip';
import type { QrConfig } from '../types/qr';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildQrStylingOptions(config: QrConfig, data: string, size = 400): Options {
  const rotationRad = (config.gradientRotation * Math.PI) / 180;

  const dotsGradient = config.useGradient
    ? {
        type: config.gradientType,
        rotation: rotationRad,
        colorStops: [
          { offset: 0, color: config.fgColor },
          { offset: 1, color: config.gradientColor2 },
        ],
      }
    : undefined;

  return {
    width: size,
    height: size,
    type: 'svg',
    data: data || 'https://quadrat.studio',
    margin: config.margin,
    image: config.logoDataUrl || undefined,
    qrOptions: {
      typeNumber: 0,
      mode: 'Byte',
      errorCorrectionLevel: config.ecc,
    },
    imageOptions: {
      hideBackgroundDots: config.hideBgDots,
      imageSize: config.logoSize,
      margin: config.logoMargin,
      crossOrigin: 'anonymous',
    },
    dotsOptions: {
      type: config.dotStyle,
      color: config.fgColor,
      gradient: dotsGradient,
    },
    cornersSquareOptions: {
      type: config.cornerSquareStyle,
      color: config.customEyeColors ? config.eyeOuterColor : config.fgColor,
      gradient: !config.customEyeColors ? dotsGradient : undefined,
    },
    cornersDotOptions: {
      type: config.cornerDotStyle,
      color: config.customEyeColors ? config.eyeInnerColor : config.fgColor,
      gradient: !config.customEyeColors ? dotsGradient : undefined,
    },
    backgroundOptions: {
      color: config.transparentBg ? 'transparent' : config.bgColor,
    },
  };
}

/**
 * Generates a raw SVG string for the QR code and composes the selected frame
 * directly into the SVG so live preview, SVG downloads, and 4K PNG exports
 * are 100% pixel-identical.
 */
export async function generateFramedSvgString(
  config: QrConfig,
  data: string,
  baseSize = 400
): Promise<{ svg: string; width: number; height: number }> {
  const qr = new QRCodeStyling(buildQrStylingOptions(config, data, baseSize));
  const rawBlob = await qr.getRawData('svg');
  if (!rawBlob) {
    throw new Error('Failed to generate QR SVG');
  }
  const rawText = rawBlob instanceof Blob ? await rawBlob.text() : rawBlob.toString('utf-8');

  // Extract inner content of the generated <svg ...>...</svg>
  const innerMatch = rawText.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  const qrInner = innerMatch ? innerMatch[1] : rawText;

  if (config.frameStyle === 'none') {
    return { svg: rawText, width: baseSize, height: baseSize };
  }

  const label = escapeXml((config.frameText || 'SCAN ME').trim().toUpperCase().slice(0, 28));
  const frameBg = config.transparentBg ? '#FFFFFF' : config.bgColor;
  const accent = config.frameColor || '#11141A';
  const textFill = config.frameTextColor || '#FFFFFF';
  const fontFamily = "'Bricolage Grotesque', 'Figtree', -apple-system, BlinkMacSystemFont, sans-serif";

  if (config.frameStyle === 'ribbon-bottom') {
    const pad = 20;
    const footerH = 68;
    const totalW = baseSize + pad * 2;
    const totalH = baseSize + pad * 2 + footerH;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">
      <rect x="2" y="2" width="${totalW - 4}" height="${totalH - 4}" rx="28" fill="${frameBg}" stroke="${accent}" stroke-width="4"/>
      <g transform="translate(${pad}, ${pad})">${qrInner}</g>
      <rect x="20" y="${baseSize + pad + 8}" width="${totalW - 40}" height="${footerH - 18}" rx="14" fill="${accent}"/>
      <text x="${totalW / 2}" y="${baseSize + pad + 8 + (footerH - 18) / 2 + 1}" text-anchor="middle" dominant-baseline="middle" fill="${textFill}" font-family="${fontFamily}" font-weight="700" font-size="18" letter-spacing="2.2">${label}</text>
    </svg>`;
    return { svg, width: totalW, height: totalH };
  }

  if (config.frameStyle === 'ribbon-top') {
    const pad = 20;
    const headerH = 68;
    const totalW = baseSize + pad * 2;
    const totalH = baseSize + pad * 2 + headerH;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">
      <rect x="2" y="2" width="${totalW - 4}" height="${totalH - 4}" rx="28" fill="${frameBg}" stroke="${accent}" stroke-width="4"/>
      <rect x="20" y="18" width="${totalW - 40}" height="${headerH - 16}" rx="14" fill="${accent}"/>
      <text x="${totalW / 2}" y="${18 + (headerH - 16) / 2 + 1}" text-anchor="middle" dominant-baseline="middle" fill="${textFill}" font-family="${fontFamily}" font-weight="700" font-size="18" letter-spacing="2.2">${label}</text>
      <g transform="translate(${pad}, ${headerH + 12})">${qrInner}</g>
    </svg>`;
    return { svg, width: totalW, height: totalH };
  }

  if (config.frameStyle === 'card') {
    const pad = 24;
    const footerH = 54;
    const totalW = baseSize + pad * 2;
    const totalH = baseSize + pad * 2 + footerH;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">
      <rect x="2" y="2" width="${totalW - 4}" height="${totalH - 4}" rx="24" fill="${frameBg}" stroke="#D6DCE5" stroke-width="2.5"/>
      <g transform="translate(${pad}, ${pad})">${qrInner}</g>
      <line x1="28" y1="${baseSize + pad + 10}" x2="${totalW - 28}" y2="${baseSize + pad + 10}" stroke="#E2E6EC" stroke-width="1.5"/>
      <text x="${totalW / 2}" y="${baseSize + pad + 38}" text-anchor="middle" dominant-baseline="middle" fill="${accent}" font-family="${fontFamily}" font-weight="700" font-size="16" letter-spacing="2.6">${label}</text>
    </svg>`;
    return { svg, width: totalW, height: totalH };
  }

  if (config.frameStyle === 'brackets') {
    const pad = 32;
    const footerH = 48;
    const totalW = baseSize + pad * 2;
    const totalH = baseSize + pad * 2 + footerH;
    const bLen = 38;
    const inset = 14;
    const qrBottom = baseSize + pad + 12;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">
      <rect x="0" y="0" width="${totalW}" height="${totalH}" rx="16" fill="${frameBg}"/>
      <g fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="square">
        <path d="M ${inset} ${inset + bLen} L ${inset} ${inset} L ${inset + bLen} ${inset}"/>
        <path d="M ${totalW - inset - bLen} ${inset} L ${totalW - inset} ${inset} L ${totalW - inset} ${inset + bLen}"/>
        <path d="M ${inset} ${qrBottom - bLen} L ${inset} ${qrBottom} L ${inset + bLen} ${qrBottom}"/>
        <path d="M ${totalW - inset - bLen} ${qrBottom} L ${totalW - inset} ${qrBottom} L ${totalW - inset} ${qrBottom - bLen}"/>
      </g>
      <g transform="translate(${pad}, ${pad})">${qrInner}</g>
      <text x="${totalW / 2}" y="${qrBottom + 32}" text-anchor="middle" dominant-baseline="middle" fill="${accent}" font-family="${fontFamily}" font-weight="700" font-size="15" letter-spacing="3.2">${label}</text>
    </svg>`;
    return { svg, width: totalW, height: totalH };
  }

  // ticket style
  const pad = 24;
  const stubH = 74;
  const totalW = baseSize + pad * 2;
  const totalH = baseSize + pad * 2 + stubH;
  const splitY = baseSize + pad + 10;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">
    <defs>
      <mask id="ticket-cutout">
        <rect x="0" y="0" width="${totalW}" height="${totalH}" fill="white"/>
        <circle cx="0" cy="${splitY}" r="14" fill="black"/>
        <circle cx="${totalW}" cy="${splitY}" r="14" fill="black"/>
      </mask>
    </defs>
    <g mask="url(#ticket-cutout)">
      <rect x="0" y="0" width="${totalW}" height="${totalH}" rx="20" fill="${frameBg}"/>
      <rect x="0" y="${splitY}" width="${totalW}" height="${totalH - splitY}" fill="${accent}"/>
      <rect x="1.5" y="1.5" width="${totalW - 3}" height="${totalH - 3}" rx="19" fill="none" stroke="${accent}" stroke-width="3"/>
      <g transform="translate(${pad}, ${pad})">${qrInner}</g>
      <line x1="20" y1="${splitY}" x2="${totalW - 20}" y2="${splitY}" stroke="${textFill}" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="6 6"/>
      <text x="${totalW / 2}" y="${splitY + (totalH - splitY) / 2 + 2}" text-anchor="middle" dominant-baseline="middle" fill="${textFill}" font-family="${fontFamily}" font-weight="700" font-size="18" letter-spacing="2.4">${label}</text>
    </g>
  </svg>`;
  return { svg, width: totalW, height: totalH };
}

export async function svgToRasterBlob(
  svgString: string,
  width: number,
  height: number,
  targetSize: number,
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp' = 'image/png'
): Promise<Blob> {
  const scale = targetSize / Math.max(width, height);
  const canvasW = Math.round(width * scale);
  const canvasH = Math.round(height * scale);

  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = (err) => reject(err);
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    if (mimeType === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvasW, canvasH);
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, canvasW, canvasH);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), mimeType, 0.96)
    );
    if (!blob) throw new Error('Failed to encode raster image');
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportQrFile(
  config: QrConfig,
  data: string,
  format: 'svg' | 'png' | 'webp' | 'jpeg',
  filenameBase = 'quadrat-qr'
): Promise<void> {
  const { svg, width, height } = await generateFramedSvgString(config, data, 400);

  if (format === 'svg') {
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    triggerDownload(blob, `${filenameBase}.svg`);
    return;
  }

  const mimeMap = {
    png: 'image/png',
    webp: 'image/webp',
    jpeg: 'image/jpeg',
  } as const;

  const blob = await svgToRasterBlob(svg, width, height, config.exportSize, mimeMap[format]);
  triggerDownload(blob, `${filenameBase}.${format}`);
}

export async function copyQrPngToClipboard(config: QrConfig, data: string): Promise<void> {
  const { svg, width, height } = await generateFramedSvgString(config, data, 400);
  const blob = await svgToRasterBlob(svg, width, height, Math.min(config.exportSize, 2048), 'image/png');
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
}

export interface BatchEntry {
  id: string;
  label: string;
  data: string;
}

export async function exportBatchZip(
  entries: BatchEntry[],
  config: QrConfig,
  format: 'png' | 'svg',
  onProgress?: (completed: number, total: number) => void
): Promise<void> {
  const zip = new JSZip();
  const safeName = (s: string, idx: number) =>
    (s || `qr-${idx + 1}`)
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || `qr-${idx + 1}`;

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const itemConfig: QrConfig = {
      ...config,
      frameText: config.frameStyle !== 'none' && entry.label ? entry.label.slice(0, 24) : config.frameText,
    };
    const { svg, width, height } = await generateFramedSvgString(itemConfig, entry.data, 400);
    const name = `${String(i + 1).padStart(2, '0')}-${safeName(entry.label, i)}`;

    if (format === 'svg') {
      zip.file(`${name}.svg`, svg);
    } else {
      const pngBlob = await svgToRasterBlob(svg, width, height, Math.min(config.exportSize, 2048), 'image/png');
      zip.file(`${name}.png`, pngBlob);
    }
    onProgress?.(i + 1, entries.length);
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(zipBlob, `quadrat-batch-${entries.length}-${format}.zip`);
}
