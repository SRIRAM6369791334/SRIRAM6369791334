import {existsSync,readFileSync} from 'node:fs';
const portraitPath = existsSync('assets/avatar.jpg') ? 'assets/avatar.jpg' : 'assets/visor.jpg';
const portrait = existsSync(portraitPath) ? readFileSync(portraitPath) : null;
if (portrait && (portrait.length>180000 || portrait.readUInt16BE(0)!==0xffd8)) {
  throw Error('Use a square JPEG under 180 KB for assets/avatar.jpg');
}
import { svg, rect, circle, path, group, at, gradient, c, theme, radius, opacity, stroke } from './svg.mjs';

export function glassMaterial(def) {
  const fill = gradient(def, 'material', theme.glassStops, { x2: '.82', y2: '1' });
  const rim = gradient(def, 'chromatic-rim', theme.rimStops, { x2: '1', y2: '.72' });
  const light = gradient(def, 'ambient', [[0,'sky',0.38],[.52,'sky',.10],[1,'sky',0]],
    { cx: '.14', cy: '.03', r: '.82' }, 'radialGradient');
  const reflection = gradient(def, 'corner', [[0,'pink',.44],[.26,'violet',.24],[1,'violet',0]],
    { cx: '.96', cy: '.95', r: '.53' }, 'radialGradient');
  const shadow = gradient(def, 'density', [[0,'void',0],[.53,'void',.22],[1,'void',0]],
    { x2: '0', y2: '1' });
  const edge = gradient(def, 'specular', [[0,'pearl',0],[.14,'pearl',.92],[.45,'cyan',.50],[1,'cyan',0]]);
  const texture = def('material-grain', 'pattern', { width: 8, height: 8, patternUnits: 'userSpaceOnUse' },
    circle(2, 2, .45, { fill: c.pearl, opacity: .16 }) + circle(6, 5, .34, { fill: c.lavender, opacity: .11 }));
  const aura = gradient(def, 'aura', [[0,'sky',.48],[.45,'violet',.19],[1,'violet',0]], {}, 'radialGradient');
  const spectrum = gradient(def, 'spectrum', [[0,'pearl'],[.25,'cyan'],[.47,'lavender'],[.64,'pink'],[.83,'pearl'],[1,'cyan']],
    { x2: '.22', y2: '1' });
  const prism = gradient(def,'prism-light',[[0,'pearl'],[.15,'pink'],[.38,'violet',.7],[.67,'sky',.22],[1,'cyan',0]],{},'radialGradient');
  const ice = gradient(def,'ice-light',[[0,'pearl'],[.08,'cyan'],[.36,'sky',.65],[1,'sky',0]],{},'radialGradient');
  const lens = gradient(def,'lens',[[0,'navy'],[.6,'indigo'],[.86,'glass'],[1,'lavender',.55]],{},'radialGradient');
  const capsule = gradient(def,'capsule',[[0,'pearl',.62],[.09,'sky',.42],[.34,'indigo',.92],[.66,'navy',.96],[.9,'glass',.9],[1,'lavender',.62]],{x2:'.06',y2:'1'});
  const bloom = def('rim-bloom', 'filter', { x: '-25%', y: '-100%', width: '150%', height: '300%',
    'color-interpolation-filters': 'sRGB' }, svg('feGaussianBlur', { stdDeviation: '5' }));
  return { capsule, prism, ice, lens, fill, rim, light, reflection, shadow, edge, texture, aura, spectrum, bloom };
}

export function light(m,x,y,w,h,pink=false) {
  return svg('ellipse',{cx:x,cy:y,rx:w,ry:h,fill:pink?m.prism:m.ice});
}

export function glassCard(m, box, body, options = {}) {
  const {x,y,w,h}=box;
  const r=options.radius??radius.panel;
  const hero=options.hero && w>700;
  const frame=(n,attrs)=>{
    if (!hero) return rect(n,n,w-2*n,h-2*n,r-n,attrs);
    return path(`M 46 ${n} H 670 C 696 ${n} 693 ${14+n} 718 ${14+n} L ${w-48} ${6+n}
      Q ${w-n} ${6+n} ${w-n} 52 V ${h-46} Q ${w-n} ${h-n} ${w-46} ${h-n}
      H 46 Q ${n} ${h-n} ${n} ${h-46} V 46 Q ${n} ${n} 46 ${n}Z`,attrs);
  };
  const rim=(n,width,alpha,extra={})=>frame(n,{fill:'none',stroke:m.rim,'stroke-width':width,opacity:alpha,...extra});
  const pink=(x+y+w)%3===0;
  const depth=options.hero ? .9 : .54;
  const edge=options.hero ? 1 : .76;
  return at(x,y,frame(0,{fill:m.fill})+frame(2,{fill:m.capsule,opacity:.17})+frame(0,{fill:m.light,opacity:.53})
    +frame(0,{fill:m.reflection,opacity:.74})+frame(1,{fill:m.texture,opacity:.4})
    +rim(2,9,depth*.6,{filter:m.bloom})+rim(4,7,.13)+rim(7,.8,.3)+rim(1.3,2,edge)
    +frame(3,{fill:'none',stroke:c.navy,'stroke-width':1.5,opacity:.56})
    +frame(6,{fill:'none',stroke:m.edge,'stroke-width':1.2,opacity:.75})
    +frame(1,{fill:'none',stroke:c.pearl,'stroke-width':1.05,opacity:.7})
    +rim(hero?11:5,.95,.76)
    +light(m,31,7,34,13,pink)+light(m,w-34,h-7,35,12,!pink)
    +light(m,w*(pink?.68:.36),h-2,52,6,pink)+light(m,w*(hero?.33:pink?.27:.82),2,44,6,!pink)
    +light(m,5,h*.68,10,52,pink)+light(m,w-5,h*.33,10,45,!pink)
    +group(light(m,w*.49,2,31,6),{class:'glass-shine'})
    +body);
}

export function capsule(material, x, y, w, h, body, variant = 'neutral') {
  return at(x, y,
    rect(0, 0, w, h, Math.min(radius.capsule, h / 2), { fill: c.glass, 'fill-opacity': .82,
      stroke: variant === 'strong' ? material.rim : c.rim, 'stroke-opacity': variant === 'strong' ? .75 : .52 })
    + rect(1, 1, w - 2, h - 2, Math.min(radius.capsule - 1, h / 2 - 1),
      { fill: material.light, opacity: .7 }) + body);
}

export function ribbon(def, material, x, y, width, height, alpha = 1) {
  const film = gradient(def, 'ribbon-film', [
    [0,'sky',0],[.22,'cyan',.42],[.40,'lavender',.19],[.60,'violet',.40],[.78,'pink',.46],[1,'pearl',.12],
  ], { x2: '1', y2: '1' });
  const curl = 'M -8 109 C 63 117 155 151 228 134 C 289 120 282 87 337 65 C 378 48 435 69 512 11 C 460 72 434 90 369 101 C 322 110 310 149 253 162 C 156 184 72 115 -8 132 Z';
  const arcs = Array.from({ length: 8 }, (_, i) => path(
    `M -8 ${112 + 2 * i} C 76 ${117 + 2 * i} 156 ${155 + 3 * i} 236 ${135 + 3.5 * i} C 291 ${119 + 3 * i} 292 ${83 + 3.7 * i} 350 ${70 + 3.7 * i} C 406 ${59 + 4 * i} 444 ${64 + 3 * i} 512 ${12 + 2.4 * i}`,
    { fill: 'none', stroke: i % 3 === 0 ? material.spectrum : film,
      'stroke-width': i === 0 ? 1.3 : .58, opacity: .44 + i * .06 })).join('');
  return at(x, y, group(path(curl, { fill: film }) + arcs, {
    transform: `scale(${width / 500} ${height / 175})`, opacity: alpha,
  }));
}

export function particles(material, w, h) {
  return Array.from({ length: 82 }, (_, index) => {
    const x = 13 + (index * 139.41 + index ** 2 * 1.17) % (w - 26);
    const y = 12 + (index * 63.77) % (h - 24);
    return circle(x.toFixed(1), y.toFixed(1), index % 8 === 0 ? 1.3 : .58,
      { class:index%4===0?'float':undefined,style:'animation-delay:-'+index%6+'s', fill: index % 4 ? c.silver : material.spectrum, opacity: .10 + (index % 7) * .07 });
  }).join('');
}

export function flare(x, y, size, material) {
  return at(x, y, path(`M 0 ${-size} Q 1 -1 ${size * .68} 0 Q 1 1 0 ${size} Q -1 1 ${-size * .68} 0 Q -1 -1 0 ${-size} Z`,
    { fill: material.spectrum, opacity: .95 }));
}

export function avatar(material, x, y, r, monogram) {
  const ring = (radius, color, width, alpha, attributes) => circle(0, 0, radius,
    { fill: 'none', stroke: color, 'stroke-width': width, opacity: alpha, ...attributes });
  const arc = 'M -0.92 0.38 A 1 1 0 0 1 0.53 -0.85';
  return at(x, y,
    circle(0, 0, r * 1.31, { fill: material.prism })
    + ring(r + 8, c.cyan, 1, .6, { 'stroke-dasharray': '1 5' })
    + ring(r+5,material.spectrum,2,.95,{class:'orbit','stroke-dasharray':'64 17 9 98'})
    + ring(r+12,material.spectrum,.7,.68,{class:'orbit','stroke-dasharray':'80 120',style:'animation-direction:reverse'})
    + ring(r, material.spectrum, 5, .55, { filter: material.bloom })
    + circle(0, 0, r - 6, { fill: material.lens })
    + circle(0, 0, r - 6, { fill: material.light })
    + circle(0, 0, r - 10, { fill: material.reflection, opacity: .72 })
    + ring(r, material.spectrum, 4, 1) + ring(r-9, material.spectrum, 2, 1) + light(material,0,-r+3,46,12,true) + light(material,r-3,0,12,40)
    + ring(r - 4, c.pearl, .8, .28)
    + ring(r - 10, material.rim, .75, .72)
    + ring(r - 17, c.rim, .55, .54)
    + group(circle(0,0,r+2,{fill:'none'}) + path(arc, { transform: `scale(${r})`, fill: 'none', stroke: c.pearl,
      'stroke-width': 2.1, 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round' }),
    { class: 'ring-light' })
    + flare(r * .76, -r * .64, 9, material)
    + flare(-r * .78, r * .60, 5, material)
    + (portrait ? svg('clipPath',{id:'photo-mask'},circle(0,0,r-11))
      +svg('image',{x:11-r,y:11-r,width:2*r-22,height:2*r-22,'clip-path':'url(#photo-mask)',
        preserveAspectRatio:'xMidYMid slice',href:'data:image/jpeg;base64,'+portrait.toString('base64')})
    : svg('text', { x: -1, y: r * .27, fill: material.spectrum, 'text-anchor': 'middle',
      'font-family': theme.fonts.body, 'font-size': r * .95, 'font-weight': 750, 'letter-spacing': -4 }, monogram))
  );
}

export function graduationCrystal(def, material, x, y, size) {
  const glass = gradient(def, 'crystal', [[0,'cyan',.73],[.41,'sky',.22],[.72,'lavender',.57],[1,'pink',.66]],
    { x2: '.9', y2: '1' });
  return at(x, y, group(group(
    svg('ellipse', { cx: 49, cy: 82, rx: 46, ry: 13, fill: material.aura })
    + svg('ellipse',{cx:50,cy:94,rx:43,ry:11,fill:material.lens,stroke:material.rim})
    + svg('ellipse',{cx:50,cy:88,rx:43,ry:11,fill:material.prism,stroke:material.spectrum})
    + path('M 50 3 94 32 76 69 50 92 23 69 6 32 Z', { fill: glass, stroke: material.spectrum, 'stroke-width': 1.4 })
    + path('M 50 3 72 34 50 92 31 36 Z', { fill: glass, stroke: material.rim })
    + path('M 6 32 31 36 50 3 72 34 94 32 M 23 69 31 36 72 34 76 69 M 31 36 50 61 72 34 M 50 61 V 92',
      { fill: 'none', stroke: material.spectrum, 'stroke-width': .8, opacity: .84 })
    + path('M 6 32 50 15 94 32 50 48 Z M 19 44 V 56 L 50 69 82 55 V 43',
      { fill: c.navy, 'fill-opacity': .78, stroke: material.spectrum, 'stroke-width': 1.2 })
    + path('M 50 32 76 43 V 61', { fill: 'none', stroke: c.pink, 'stroke-width': 1.2 })
    + flare(84, 16, 7, material)
    + flare(9, 65, 5, material), { class: 'float' }), { transform: `scale(${size / 100})` }));
}
