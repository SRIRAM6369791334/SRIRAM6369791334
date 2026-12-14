import { at, c, circle, fonts, group, path, rect, stroke, svg, typography } from './svg.mjs';
import { capsule } from './glass.mjs';

const glyphs = {
  code: 'M 8 6 2 12 8 18 M 16 6 22 12 16 18 M 14 4 10 20',
  layers: 'M 12 3 22 8 12 13 2 8 Z M 2 12 12 17 22 12 M 2 16 12 21 22 16',
  database: 'M 4 6 C 4 1 20 1 20 6 V 18 C 20 23 4 23 4 18 Z M 4 6 C 4 11 20 11 20 6 M 4 12 C 4 17 20 17 20 12',
  terminal: 'M 3 5 H 21 V 19 H 3 Z M 7 9 10 12 7 15 M 12 15 H 17',
  html: 'M 4 3 H 20 L 18 20 12 22 6 20 Z M 8 7 H 16 L 15 11 H 9 L 9.4 16 12 17 15 16 15.3 13',
  css: 'M 4 3 H 20 L 18 20 12 22 6 20 Z M 8 7 H 16 L 11 11 H 15 L 14.5 16 12 17 9.5 16',
  js: 'M 3 3 H 21 V 21 H 3 Z M 11 8 V 15 Q 11 18 8 16 M 18 9 Q 14 7 14 11 L 17 13 Q 20 17 14 16',
  react: 'M 12 11.2 A .8 .8 0 1 0 12 12.8 .8 .8 0 1 0 12 11.2 M 2 12 A 10 4 0 1 0 22 12 10 4 0 1 0 2 12 M 7 3.34 A 10 4 60 1 0 17 20.66 10 4 60 1 0 7 3.34 M 7 20.66 A 10 4 -60 1 0 17 3.34 10 4 -60 1 0 7 20.66',
  wind: 'M 2 12 Q 5 5 11 9 Q 15 13 19 9 M 5 17 Q 8 12 13 15 Q 17 18 22 13',
  php: 'M 1 12 A 11 6 0 1 0 23 12 11 6 0 1 0 1 12 M 5 15 6 10 H 9 Q 10 13 6 13 M 11 14 12 8 M 11.5 11 H 15 L 14.5 14 M 16 15 17 10 H 20 Q 21 13 17 13',
  laravel: 'M 3 6 8 3 13 6 V 12 L 17 10 21 12 V 17 L 13 22 3 16 Z M 3 6 8 9 13 6 M 8 9 V 15 L 13 18 21 12 M 13 18 V 22',
  node: 'M 12 2 21 7 V 17 L 12 22 3 17 V 7 Z M 8 15 V 9 L 16 15 V 9',
  python: 'M 5 13 V 8 H 11 V 3 Q 18 2 18 7 V 11 H 12 M 19 11 V 16 H 13 V 21 Q 6 22 6 17 V 13 H 12 M 14 6 H 15 M 9 18 H 10',
  git: 'M 12 2 22 12 12 22 2 12 Z M 9 7 15 13 M 10 8 V 16 M 10 16 H 10.2 M 15 13 H 15.2',
  github: 'M 8 21 V 18 Q 4 18 4 13 Q 4 10 6 8 L 6 4 10 6 H 14 L 18 4 V 8 Q 20 10 20 13 Q 20 18 16 18 V 21 M 8 19 Q 4 20 3 17',
  vscode: 'M 3 7 17 18 21 16 V 5 L 17 3 3 15 Z M 17 3 V 18',
  language: 'M 3 5 H 14 M 8 3 V 5 M 5 8 Q 8 14 13 16 M 12 5 Q 11 12 4 16 M 13 21 18 10 23 21 M 15 17 H 21',
  education: 'M 2 8 12 3 22 8 12 13 Z M 6 11 V 17 L 12 20 18 17 V 11 M 22 8 V 16',
  badge: 'M 5 3 H 19 V 17 H 5 Z M 9 7 H 15 M 9 11 H 15 M 9 17 V 22 L 12 20 15 22 V 17',
  star: 'M 12 2 15 9 22 9 17 14 19 22 12 17 5 22 7 14 2 9 9 9 Z',
  activity: 'M 2 13 H 7 L 10 5 15 20 18 12 H 22',
  folder: 'M 2 5 H 9 L 12 8 H 22 V 19 H 2 Z',
  calendar: 'M 3 6 H 21 V 21 H 3 Z M 7 3 V 9 M 17 3 V 9 M 3 11 H 21 M 8 15 H 9 M 15 15 H 16',
  prism: 'M 12 2 22 12 12 22 2 12 Z M 12 2 15 12 12 22 9 12 Z M 2 12 H 22',
  pin: 'M 12 22 Q 4 14 4 10 A 8 8 0 1 1 20 10 Q 20 14 12 22 Z M 12 7 A 3 3 0 1 0 12 13 3 3 0 1 0 12 7',
};

export function icon(name, x, y, size = 20, color = c.cyan) {
  return at(x, y, path(glyphs[name] ?? glyphs.prism, {
    transform: `scale(${size / 24})`, fill: 'none', stroke: color, 'stroke-width': stroke.icon,
    'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }));
}

export function glyphBadge(material, name, x, y, size = 32) {
  return capsule(material, x, y, size, size, icon(name, size * .25, size * .25, size * .50), 'strong');
}

export function heading(material, title, symbol, x = 23, y = 25) {
  return glyphBadge(material, symbol, x, y)
    + typography(x + 41, y + 24, title, { size: 24, weight: 660, spacing: -.65 });
}

export function divider(x, y, width) {
  return path(`M ${x} ${y}h${width}`, { stroke: c.rim, opacity: .4, 'stroke-width': 1 });
}

export function metric(material, x, y, w, h, { label, value, symbol }) {
  return capsule(material, x, y, w, h,
    icon(symbol, 10, 10, 13)
    + typography(28, 20, label, { size: 10.5, fill: c.silver, weight: 550 })
    + typography(11, h - 10, value, { size: 22, weight: 680, family: fonts.mono, spacing: -.6 }), 'strong');
}

export function skillChip(material, x, y, label, symbol) {
  const width = Math.max(40, Math.round(label.length * 6.8 + 32));
  return {
    width, markup: capsule(material, x, y, width, 23, icon(symbol, 5, 5, 13)
      + typography(22, 16, label, { size: label.length > 9 ? 11 : 12, weight: 530 })),
  };
}

export function timeline(material, x, y, length, entries) {
  const spacing = length / Math.max(1, entries.length - 1);
  const connector = path(`M 15 14 l .1 ${spacing * (entries.length - 1)}`,
    { stroke: material.rim, opacity: .78, 'stroke-width': 1.3 });
  const nodes = entries.map(({ role, organization, detail, date, icon: name }, index) => {
    const dy = index * spacing;
    return at(0, dy, circle(15, 14, 14, { fill: c.navy, stroke: material.rim })
      + circle(15, 14, 13, { fill: material.light, class: 'node-light' })
      + icon(name, 7, 6, 16)
      + typography(42, 12, role, { size: 16, weight: 650 })
      + (organization ? typography(42, 32, organization, { size: 13.5, fill: c.cyan }) : '')
      + typography(42, organization ? 50 : 34, detail, { size: 13, fill: c.silver })
      + (date ? typography(42, organization ? 66 : 51, date, { size: 10, fill: c.lavender, family: fonts.mono }) : '')
    );
  }).join('');
  return at(x, y, connector + nodes);
}

export function listEntry(material, x, y, label, description, options = {}) {
  const { symbol = 'prism', size = 14, color = c.pearl } = options;
  return icon(symbol, x, y - 12, 15, c.lavender)
    + typography(x + 23, y, label, { size, fill: color, weight: 560 })
    + (description ? typography(x + 23, y + 18, description, { size: 12.5, fill: c.silver }) : '');
}

export function progressBar(material, x, y, w, h, ratio) {
  return rect(x, y, w, h, h / 2, { fill: c.cell })
    + (ratio ? rect(x, y, Math.max(h, w * ratio), h, h / 2, { fill: material.spectrum, opacity: .91 }) : '');
}

