import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const css = readFileSync('src/index.css', 'utf8');

type RGB = [number, number, number];

// Read the authored declarations rather than duplicating the design-token values.
// These tests check solid colors and known backgrounds, not rendered image overlays.
function declaration(selector: string, property: string, source = css): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rule = source.match(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^{}]*)\\}`))?.[1];
  const value = rule?.split(';').map((entry) => entry.trim()).find((entry) => entry.startsWith(`${property}:`))?.slice(property.length + 1).trim();
  if (!value) throw new Error(`Missing ${property} in ${selector}`);
  return value;
}

function color(value: string, background?: RGB, opacity = 1): RGB {
  const variable = value.match(/^var\((--[\w-]+)\)$/);
  if (variable) return color(declaration('@theme', variable[1]), background, opacity);
  const hex = value === 'white' ? '#ffffff' : value === 'black' ? '#000000' : value;
  let rgb: RGB;
  let alpha = opacity;
  if (/^#[0-9a-f]{6}$/i.test(hex)) {
    rgb = hex.slice(1).match(/../g)!.map((channel) => parseInt(channel, 16)) as RGB;
  } else {
    const match = value.match(/^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)(?:\s*\/\s*([\d.]+)(%)?)?\s*\)$/);
    if (!match) throw new Error(`Unsupported contrast-test color: ${value}`);
    rgb = [Number(match[1]), Number(match[2]), Number(match[3])];
    if (match[4]) alpha *= Number(match[4]) / (match[5] ? 100 : 1);
  }
  if (alpha === 1) return rgb;
  if (!background) throw new Error(`A background is required for translucent color ${value}`);
  return rgb.map((channel, index) => channel * alpha + background[index] * (1 - alpha)) as RGB;
}

function luminance(rgb: RGB) {
  const channels = rgb.map((channel) => channel / 255).map((v) => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
}
function contrast(a: RGB, b: RGB) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + .05) / (values[1] + .05);
}
const background = color(declaration(':root', 'background'));
const panel = color(declaration('@theme', '--color-panel'));

describe('solid design token contrast (WCAG AA)', () => {
  it('keeps primary text, secondary text, and placeholders legible', () => {
    const placeholder = '.search-bar input::placeholder';
    const placeholderOpacity = Number(declaration(placeholder, 'opacity'));
    for (const foreground of [
      color(declaration(':root', 'color')),
      color(declaration('.show-meta', 'color'), background),
      color(declaration('.site-credit', 'color'), background),
      color(declaration(placeholder, 'color'), background, placeholderOpacity),
    ]) expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });
  it('keeps the actual primary button colors legible in normal and hover states', () => {
    const foreground = color(declaration('.primary-button', 'color'));
    for (const selector of ['.primary-button', '.primary-button:hover']) {
      expect(contrast(foreground, color(declaration(selector, 'background')))).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('keeps authentication and footer links legible', () => {
    expect(contrast(color(declaration('.auth-prompt a', 'color')), panel)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color(declaration('.site-credit a', 'color')), background)).toBeGreaterThanOrEqual(4.5);
  });
  it('maintains non-text contrast for inactive navigation icons', () => {
    expect(declaration('.nav-icon', 'background')).toBe('currentColor');
    expect(contrast(color(declaration('.nav-link', 'color')), panel)).toBeGreaterThanOrEqual(3);
  });
});

describe('forced-colors fallback rules', () => {
  const forced = css.slice(css.indexOf('@media (forced-colors: active)'));
  it('preserves masked navigation icons and gives the current link a visible border', () => {
    expect(forced).toContain('@media (forced-colors: active)');
    expect(declaration('.nav-icon', 'forced-color-adjust', forced)).toBe('none');
    expect(declaration('.nav-icon', 'background-color', forced)).toBe('LinkText');
    expect(declaration('.nav-link[aria-current="page"]', 'border', forced)).toContain('CanvasText');
    expect(declaration('.nav-link:focus-visible', 'outline-color', forced)).toBe('Highlight');
  });
  it('keeps bookmark icon, boundary, and focus visible using the system palette', () => {
    expect(declaration('.bookmark-button', 'forced-color-adjust', forced)).toBe('none');
    expect(declaration('.bookmark-button', 'background-color', forced)).toBe('ButtonFace');
    expect(declaration('.bookmark-button', 'color', forced)).toBe('ButtonText');
    expect(declaration('.bookmark-button', 'border', forced)).toContain('ButtonText');
    expect(declaration('.bookmark-icon', 'background-color', forced)).toBe('currentColor');
    expect(declaration('.bookmark-button:hover, .bookmark-button:focus-visible', 'color', forced)).toBe('HighlightText');
    expect(declaration('.bookmark-button:focus-visible', 'outline-color', forced)).toBe('Highlight');
  });
});
