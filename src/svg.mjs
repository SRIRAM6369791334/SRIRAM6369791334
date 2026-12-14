import { readFileSync } from 'node:fs';

export const theme = JSON.parse(readFileSync(new URL('../config/theme.json', import.meta.url), 'utf8'));
export const { colors: c, fonts, type, layout, radius, stroke, opacity, motion } = theme;

export function escapeXml(value) {
  return String(value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
    })[character]);
}

export function svg(tag, attributes = {}, content = '') {
  const args = Object.entries(attributes).filter(([, value]) => value !== undefined)
    .map(([name, value]) => ` ${name}="${escapeXml(value)}"`).join('');
  return content === '' ? `<${tag}${args}/>` : `<${tag}${args}>${content}</${tag}>`;
}

export function typography(x, y, value, options = {}) {
  const { size = type.body, fill = c.pearl, weight = 400, family = fonts.body, spacing,
    anchor, italic, ...attributes } = options;
  return svg('text', { x, y, fill, 'font-size': size, 'font-weight': weight,
    'font-family': family, 'letter-spacing': spacing, 'text-anchor': anchor,
    'font-style': italic ? 'italic' : undefined, ...attributes }, escapeXml(value));
}

export function lines(x, y, items, options = {}, leading = 20) {
  return items.map((item, index) => typography(x, y + index * leading, item, options)).join('');
}

export const rect = (x, y, width, height, rx, attributes = {}) =>
  svg('rect', { x, y, width, height, rx, ...attributes });
export const path = (d, attributes = {}) => svg('path', { d, ...attributes });
export const circle = (cx, cy, r, attributes = {}) => svg('circle', { cx, cy, r, ...attributes });
export const group = (content, attributes) => svg('g', attributes, content);
export const at = (x, y, content) => group(content, { transform: `translate(${x} ${y})` });

export function document(width, height, name, summary, render) {
  const defs = new Map();
  const register = (id, tag, attributes, content) => {
    const entry = svg(tag, { id, ...attributes }, content);
    if (defs.has(id) && defs.get(id) !== entry) throw new Error(`Conflicting SVG definition ${id}`);
    defs.set(id, entry);
    return `url(#${id})`;
  };
  const body = render(register);
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + svg('svg', {
    xmlns: 'http://www.w3.org/2000/svg', viewBox: `0 0 ${width} ${height}`, width, height,
    role: 'img', 'aria-labelledby': 'graphic-title graphic-summary',
  }, svg('title', { id: 'graphic-title' }, escapeXml(name))
    + svg('desc', { id: 'graphic-summary' }, escapeXml(summary))
    + svg('defs', {}, [...defs.values()].join('\n'))
    + svg('style', {}, animationCss)
    + body) + '\n';
}

const animationCss = `
.ring-light { transform-box: fill-box; transform-origin: center; animation: orbit ${motion.shine} ${motion.easing} 1 both; }
.glass-shine { animation: shine ${motion.shine} ${motion.easing} 1 both; }
.float { animation: float ${motion.float} ${motion.easing} 1 both; }
.node-light { animation: pulse ${motion.float} ${motion.easing} 1 both; }
.snake-motion { animation: snake ${motion.snake} linear 1 both; }
@keyframes orbit { from { transform: rotate(-325deg); } to { transform: rotate(36deg); } }
@keyframes shine { from { transform: translateX(-85px); opacity: .3; } 52% { opacity: .88; } to { transform: translateX(100px); opacity: .46; } }
@keyframes float { 0%, 100% { transform: translateY(0); } 48% { transform: translateY(-7px); } }
@keyframes pulse { 0%, 100% { opacity: .42; } 55% { opacity: .93; } }
@keyframes snake { from { stroke-dashoffset: var(--travel); } to { stroke-dashoffset: -86; } }
@media (prefers-reduced-motion: reduce) {
  .ring-light,.glass-shine,.float,.node-light,.snake-motion { animation: none !important; }
}`;

export function gradient(register, id, stops, attributes = {}, tag = 'linearGradient') {
  return register(id, tag, attributes, stops.map(([offset, color, alpha]) =>
    svg('stop', { offset, 'stop-color': c[color] ?? color, 'stop-opacity': alpha })).join(''));
}

export function trim(value, limit) {
  const chars = Array.from(value);
  return chars.length > limit ? chars.slice(0, limit - 1).join('').trimEnd() + '…' : value;
}
