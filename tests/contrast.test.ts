import { describe, expect, it } from 'vitest';

function luminance(hex: string) {
  const rgb = hex.match(/.{2}/g)!.map((channel) => parseInt(channel, 16) / 255).map((v) => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
}
function contrast(a: string, b: string) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + .05) / (values[1] + .05);
}

describe('solid design token contrast (WCAG AA)', () => {
  it('keeps primary text, secondary text, action text and links legible', () => {
    for (const [foreground, background] of [['ffffff', '10141e'], ['c3c4c7', '10141e'], ['93959a', '10141e'], ['10141e', 'fc4747'], ['fc4747', '161d2f']]) {
      expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('maintains non-text contrast for inactive navigation icons', () => {
    expect(contrast('5a698f', '161d2f')).toBeGreaterThanOrEqual(3);
  });
});
