/** HSV color representation matching `@fluentui/react-color-picker` v9 (`h`: 0–360, `s`/`v`/`a`: 0–1). */
export interface FuiHsvColor {
  readonly h: number;
  readonly s: number;
  readonly v: number;
  readonly a?: number;
}

/** HSL color representation (`h`: 0–360, `s`/`l`/`a`: 0–1). */
export interface FuiHslColor {
  readonly h: number;
  readonly s: number;
  readonly l: number;
  readonly a: number;
}

export const DEFAULT_HSV_COLOR: FuiHsvColor = { h: 0, s: 1, v: 1, a: 1 };

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function roundTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Normalizes partial or out-of-range HSV values into valid bounds. */
export function normalizeHsvColor(color: Partial<FuiHsvColor> | null | undefined): FuiHsvColor {
  const h = Number.isFinite(color?.h) ? clamp(Math.round(color!.h!), 0, 360) : 0;
  const s = Number.isFinite(color?.s) ? clamp(roundTwoDecimals(color!.s!), 0, 1) : 1;
  const v = Number.isFinite(color?.v) ? clamp(roundTwoDecimals(color!.v!), 0, 1) : 1;
  const a = Number.isFinite(color?.a) ? clamp(roundTwoDecimals(color!.a!), 0, 1) : 1;
  return { h, s, v, a };
}

/** Converts an HSV color to HSL. */
export function hsvToHsl(color: FuiHsvColor): FuiHslColor {
  const h = color.h;
  const s = color.s;
  const v = color.v;
  const a = color.a ?? 1;
  const l = v * (1 - s / 2);
  const hslSaturation = l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l);
  return { h, s: hslSaturation, l, a };
}

/** Formats an HSV color as a CSS `hsla(...)` string. */
export function hsvToCssString(color: FuiHsvColor): string {
  const hsl = hsvToHsl(color);
  const s = Number((hsl.s * 100).toFixed(2));
  const l = Number((hsl.l * 100).toFixed(2));
  return `hsla(${hsl.h}, ${s}%, ${l}%, ${hsl.a})`;
}

/** Converts an HSV color to a `#rrggbb` (or `#rrggbbaa` when `includeAlpha` is true) hex string. */
export function hsvToHex(color: FuiHsvColor, includeAlpha = false): string {
  const h = ((color.h % 360) + 360) % 360;
  const s = clamp(color.s, 0, 1);
  const v = clamp(color.v, 0, 1);
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;

  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) {
    [r, g, b] = [c, x, 0];
  } else if (h < 120) {
    [r, g, b] = [x, c, 0];
  } else if (h < 180) {
    [r, g, b] = [0, c, x];
  } else if (h < 240) {
    [r, g, b] = [0, x, c];
  } else if (h < 300) {
    [r, g, b] = [x, 0, c];
  } else {
    [r, g, b] = [c, 0, x];
  }

  const toHex = (n: number) =>
    Math.round(clamp(n, 0, 1) * 255)
      .toString(16)
      .padStart(2, '0');
  const rgb = `#${toHex(r + m)}${toHex(g + m)}${toHex(b + m)}`;
  return includeAlpha ? `${rgb}${toHex(color.a ?? 1)}` : rgb;
}

const HEX_COLOR_PATTERN = /^#?(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

/** Parses a `#rgb`, `#rrggbb`, or `#rrggbbaa` hex string into an HSV color. */
export function hexToHsv(hex: string): FuiHsvColor | null {
  const trimmed = hex.trim();
  if (!HEX_COLOR_PATTERN.test(trimmed)) {
    return null;
  }

  const cleaned = trimmed.replace(/^#/, '');
  let rHex: string;
  let gHex: string;
  let bHex: string;
  let aHex = 'ff';

  if (cleaned.length === 3) {
    rHex = cleaned[0] + cleaned[0];
    gHex = cleaned[1] + cleaned[1];
    bHex = cleaned[2] + cleaned[2];
  } else if (cleaned.length === 6) {
    rHex = cleaned.slice(0, 2);
    gHex = cleaned.slice(2, 4);
    bHex = cleaned.slice(4, 6);
  } else {
    rHex = cleaned.slice(0, 2);
    gHex = cleaned.slice(2, 4);
    bHex = cleaned.slice(4, 6);
    aHex = cleaned.slice(6, 8);
  }

  const r = parseInt(rHex, 16) / 255;
  const g = parseInt(gHex, 16) / 255;
  const b = parseInt(bHex, 16) / 255;
  const a = parseInt(aHex, 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === r) {
      h = 60 * (((g - b) / delta) % 6);
    } else if (max === g) {
      h = 60 * ((b - r) / delta + 2);
    } else {
      h = 60 * ((r - g) / delta + 4);
    }
  }
  if (h < 0) {
    h += 360;
  }

  const s = max === 0 ? 0 : delta / max;
  return normalizeHsvColor({ h, s, v: max, a });
}
