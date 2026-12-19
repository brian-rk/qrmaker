import type { QrConfig, ScannabilityCheck, ScannabilityReport } from '../types/qr';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [17, 20, 26];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function getRelativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getRelativeLuminance(hex1);
  const l2 = getRelativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function analyzeScannability(config: QrConfig, payloadString: string): ScannabilityReport {
  const effectiveBg = config.transparentBg ? '#FFFFFF' : config.bgColor;
  const bgLum = getRelativeLuminance(effectiveBg);

  const fgLum1 = getRelativeLuminance(config.fgColor);
  let minContrast = getContrastRatio(config.fgColor, effectiveBg);
  let worstFgLum = fgLum1;

  if (config.useGradient) {
    const c2 = getContrastRatio(config.gradientColor2, effectiveBg);
    if (c2 < minContrast) {
      minContrast = c2;
      worstFgLum = getRelativeLuminance(config.gradientColor2);
    }
  }

  const isInverted = worstFgLum > bgLum;
  const payloadBytes = new TextEncoder().encode(payloadString).length;
  const hasLogo = Boolean(config.logoDataUrl);

  const checks: ScannabilityCheck[] = [];
  let score = 100;

  // 1. Contrast check
  if (minContrast >= 7) {
    checks.push({
      id: 'contrast',
      label: 'Optical Contrast',
      status: 'pass',
      detail: `${minContrast.toFixed(1)}:1 ratio exceeds high-speed scanner threshold`,
    });
  } else if (minContrast >= 4.2) {
    score -= 14;
    checks.push({
      id: 'contrast',
      label: 'Optical Contrast',
      status: 'caution',
      detail: `${minContrast.toFixed(1)}:1 is readable in good light; 7:1+ recommended for print`,
    });
  } else {
    score -= 42;
    checks.push({
      id: 'contrast',
      label: 'Optical Contrast',
      status: 'fail',
      detail: `${minContrast.toFixed(1)}:1 is too low; cameras may fail to detect modules`,
    });
  }

  // 2. Polarity check (dark foreground on light background is ISO standard)
  if (isInverted) {
    score -= 22;
    checks.push({
      id: 'polarity',
      label: 'Finder Polarity',
      status: 'caution',
      detail: 'Inverted (light modules on dark surface). Older scanners prefer dark-on-light',
    });
  } else {
    checks.push({
      id: 'polarity',
      label: 'Finder Polarity',
      status: 'pass',
      detail: 'Standard dark-on-light polarity for universal camera support',
    });
  }

  // 3. Quiet zone check
  if (config.margin >= 12) {
    checks.push({
      id: 'quiet-zone',
      label: 'Quiet Zone Margin',
      status: 'pass',
      detail: `${config.margin}px buffer isolates finder patterns cleanly`,
    });
  } else if (config.margin >= 6) {
    score -= 10;
    checks.push({
      id: 'quiet-zone',
      label: 'Quiet Zone Margin',
      status: 'caution',
      detail: `${config.margin}px margin is tight; 12px+ recommended near graphics`,
    });
  } else {
    score -= 22;
    checks.push({
      id: 'quiet-zone',
      label: 'Quiet Zone Margin',
      status: 'fail',
      detail: 'Missing quiet zone can prevent cameras from locating corner finders',
    });
  }

  // 4. Logo + Error Correction safety
  if (hasLogo) {
    if (config.ecc === 'H' && config.logoSize <= 0.34) {
      checks.push({
        id: 'logo-ecc',
        label: 'Logo Recovery',
        status: 'pass',
        detail: `Level H (30% recovery) safely absorbs ${(config.logoSize * 100).toFixed(0)}% emblem`,
      });
    } else if (config.ecc === 'Q' && config.logoSize <= 0.25) {
      score -= 8;
      checks.push({
        id: 'logo-ecc',
        label: 'Logo Recovery',
        status: 'caution',
        detail: 'Level Q works for small logos; switch to Level H for maximum reliability',
      });
    } else {
      score -= 28;
      checks.push({
        id: 'logo-ecc',
        label: 'Logo Recovery',
        status: 'fail',
        detail: `Logo (${(config.logoSize * 100).toFixed(0)}%) risks data loss at ECC ${config.ecc}. Use Level H or shrink logo`,
      });
    }
  } else {
    checks.push({
      id: 'ecc',
      label: 'Error Correction',
      status: 'pass',
      detail: `Level ${config.ecc} active (${
        config.ecc === 'L' ? '7%' : config.ecc === 'M' ? '15%' : config.ecc === 'Q' ? '25%' : '30%'
      } damage tolerance)`,
    });
  }

  // 5. Payload density
  if (payloadBytes > 280) {
    score -= 15;
    checks.push({
      id: 'density',
      label: 'Matrix Density',
      status: 'caution',
      detail: `${payloadBytes} bytes creates fine modules; print at least 4cm × 4cm`,
    });
  } else {
    checks.push({
      id: 'density',
      label: 'Matrix Density',
      status: 'pass',
      detail: `${payloadBytes} bytes produces a crisp, fast-focusing grid`,
    });
  }

  score = Math.max(0, Math.min(100, score));
  const grade = score >= 82 ? 'Excellent' : score >= 55 ? 'Caution' : 'High Risk';

  return {
    score,
    grade,
    contrastRatio: minContrast,
    isInverted,
    payloadBytes,
    checks,
  };
}
