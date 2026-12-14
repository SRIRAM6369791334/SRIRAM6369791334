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
.ring-light,.orbit { transform-box:fill-box;transform-origin:center;animation:orbit 14s linear infinite }
.glass-shine { animation:shine 8s ease-in-out infinite alternate }
.float { animation:float ${motion.float} ${motion.easing} infinite }
.node-light { animation:pulse 4s ease-in-out infinite }
.snake-motion { animation:snake 11s linear infinite alternate }
.drift { animation:drift 10s ease-in-out infinite alternate }
.tracer { animation:trace 5s linear infinite }
.tower { transform-box:fill-box;transform-origin:bottom;animation:rise 7s ease-in-out infinite }
.figure { animation:reveal 6s ease-in-out infinite }
@keyframes reveal { 0%,100% {fill:#f4f5ff} 50% {fill:#7df7ff} }
@keyframes rise { 0%,100% {transform:scaleY(1)} 50% {transform:scaleY(.92)} }
@keyframes trace { to {stroke-dashoffset:-200} }
@keyframes drift { from {transform:translate(-8px,6px)} to {transform:translate(14px,-9px)} }
@keyframes orbit { to { transform:rotate(360deg) } }
@keyframes shine { from { transform: translateX(-85px); opacity: .3; } 52% { opacity: .88; } to { transform: translateX(100px); opacity: .46; } }
@keyframes float { 0%, 100% { transform: translateY(0); } 48% { transform: translateY(-7px); } }
@keyframes pulse { 0%, 100% { opacity: .42; } 55% { opacity: .93; } }
@keyframes snake { from { stroke-dashoffset: var(--travel); } to { stroke-dashoffset: -86; } }
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; }
}`;

export function gradient(register, id, stops, attributes = {}, tag = 'linearGradient') {
  return register(id, tag, attributes, stops.map(([offset, color, alpha]) =>
    svg('stop', { offset, 'stop-color': c[color] ?? color, 'stop-opacity': alpha })).join(''));
}

export function trim(value, limit) {
  const chars = Array.from(value);
  return chars.length > limit ? chars.slice(0, limit - 1).join('').trimEnd() + '…' : value;
}
