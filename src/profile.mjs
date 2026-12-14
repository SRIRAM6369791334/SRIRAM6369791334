import { at, c, circle, fonts, group, lines, path, radius, rect, svg, trim, typography } from './svg.mjs';
import { avatar, capsule, flare, glassCard, graduationCrystal, particles, ribbon } from './glass.mjs';
import { divider, heading, icon, listEntry, metric, skillChip, timeline } from './components.mjs';

const compactCard = (box) => box.w < 400;
const formatted = (number) => new Intl.NumberFormat('en-US').format(number);
const usableProjects = (profile, data) => profile.projects
  .filter(({ repo }) => data?.repos.some(({ name }) => name.toLowerCase() === repo.toLowerCase()));

export function hero(def, material, box, profile, data) {
  const compact = compactCard(box);
  const { w, h } = box;
  const track = data ? [
    { label: 'Public repos', value: formatted(data.repos.length), symbol: 'folder' },
    { label: 'Public stars', value: formatted(data.repos.reduce((total, repo) => total + repo.stars, 0)), symbol: 'star' },
    { label: 'Contributions', value: formatted(data.days.reduce((total, day) => total + day.count, 0)), symbol: 'activity' },
    { label: 'Active days', value: formatted(data.days.filter(({ count }) => count > 0).length), symbol: 'calendar' },
  ] : [
    { label: 'Focus', value: 'Web', symbol: 'code' },
    { label: 'Focus', value: 'Data', symbol: 'database' },
    { label: 'Focus', value: 'Automation', symbol: 'terminal' },
    { label: 'Focus', value: 'Apps', symbol: 'layers' },
  ];
  const x = compact ? 23 : 259;
  const metricStart = compact ? 23 : w - 280;
  const metricWidth = compact ? (w - 58) / 2 : 119;
  const metricsY = compact ? 303 : 82;
  const mainY = compact ? 219 : 133;
  const stripText = compact ? `GitHub / ${profile.account}` : `GitHub    /    ${profile.account}`;
  const clipping = def('hero-clip', 'clipPath', {}, rect(.5, .5, w - 1, h - 1, radius.hero));
  const art = group(particles(material, w, h)
    + ribbon(def, material, compact ? -22 : -22, compact ? 47 : 44, compact ? 403 : 1025, compact ? 157 : 253, .78)
    + ribbon(def, material, compact ? 35 : 535, compact ? 217 : 124, compact ? 334 : 456, compact ? 114 : 108, .42)
    + flare(w - 39, compact ? 57 : 43, compact ? 9 : 14, material),
  { 'clip-path': clipping });

  const identityStrip = capsule(material, 21, h - 56, w - 42, 34,
    icon('github', 12, 8, 17) + typography(37, 22, stripText,
      { size: compact ? 11.3 : 13.4, fill: c.pearl, family: fonts.mono })
    + icon('pin', compact ? 245 : w - 151, 8, 16)
    + typography(compact ? 266 : w - 126, 22, profile.location, { size: 12, fill: c.silver }),
  'strong');

  return glassCard(material, box, art
    + avatar(material, compact ? w / 2 : 134, compact ? 103 : 143, compact ? 64 : 88, profile.monogram)
    + typography(x, mainY, profile.name, {
      size: compact ? 49 : 65, weight: 730, spacing: compact ? -2.8 : -3.9, fill: c.pearl,
    })
    + typography(x + 2, mainY + (compact ? 32 : 41), profile.role, { size: compact ? 18 : 23, fill: c.cyan, weight: 600 })
    + lines(x + 2, mainY + (compact ? 55 : 73), profile.intro,
      { size: compact ? 13.7 : 16, fill: c.silver }, compact ? 17 : 23)
    + track.map((entry, i) => metric(material, metricStart + (i % 2) * (metricWidth + 12),
      metricsY + Math.floor(i / 2) * 65, metricWidth, 55, entry)).join('')
    + identityStrip, { hero: true, radius: radius.hero });
}

export function skills(material, box, profile) {
  const compact = compactCard(box);

  const start = 24;
  let y = 87;
  const skills = profile.skills.map(({ name, items }, index) => {
    const caption = typography(start, y, name, { size: 13, weight: 660, fill: c.silver });
    y += 12;
    let x = start;
    let chips = '';
    for (const [label, symbol] of items) {
      const { width } = skillChip(material, 0, 0, label, symbol);
      if (x + width > box.w - (compact ? 20 : 26)) {
        x = start;
        y += 27;
      }
      chips += skillChip(material, x, y, label, symbol).markup;
      x += width + 6;
    }
    y += 47;
    return caption + chips + (index < profile.skills.length - 1 ? divider(start, y - 18, box.w - start * 2) : '');
  }).join('');
  return glassCard(material, box, heading(material, 'Skills', 'code') + skills);
}

export function experience(material, box, profile) {
  const entries = profile.experience;
  const hasDates = entries.some(({ date }) => date);
  const duration = Math.max(0, entries.length - 1) * (hasDates ? 78 : 71);
  const height = box.h;
  return glassCard(material, box, heading(material, 'Experience', 'layers')
    + timeline(material, 26, 85, duration, entries)
    + divider(24, height - 43, box.w - 48)
    + typography(24, height - 22, 'Web applications and full-stack development', { size: 13, fill: c.silver }));
}

export function education(def, material, box, profile) {
  const { degree, institution, period, metrics } = profile.education;
  const compact = compactCard(box);
  const crystal = graduationCrystal(def, material, box.w - (compact ? 93 : 154), compact ? 20 : 54, compact ? 64 : 112);
  return glassCard(material, box, crystal + heading(material, 'Education', 'education')
    + typography(24, 79, period, { size: 11, fill: c.lavender, family: fonts.mono, spacing: 1.5 })
    + typography(24, 108, degree, { size: compact ? 16.4 : 19.2, weight: 650 })
    + typography(24, 130, institution, { size: 13.5, fill: c.silver })
    + metrics.map(([label, value], i) => capsule(material, 24 + i * 84, 145, 77, 22,
      typography(8, 15, `${label} ${value}`, { size: 11, fill: c.pearl, family: fonts.mono }))).join(''));
}

export function certifications(material, box, profile) {
  const entries = profile.certifications.length ? profile.certifications : profile.training;
  return glassCard(material, box, heading(material, profile.certifications.length ? 'Certifications' : 'Training', 'badge')
    + entries.map((entry, i) => {
      const words = entry.split(' ');
      const label = box.w < 300 && entry.length > 25 ? words.slice(0, -1).join(' ') : entry;
      return listEntry(material, 24, 88 + 46 * i, label, label === entry ? null : words.at(-1), { size: 13.5 });
    }).join(''));
}

export function projects(material, box, profile, data) {
  const items = usableProjects(profile, data);
  return glassCard(material, box, heading(material, 'Selected projects', 'folder')
    + (items.length
      ? items.map(({ name, category }, i) => {
        const y = 91 + i * (box.w < 400 ? 47 : 61);
        return listEntry(material, 25, y, name, category, { symbol: 'folder', size: 15 })
          + (i < items.length - 1 ? divider(48, y + (box.w < 400 ? 28 : 36), box.w - 73) : '');
      }).join('')
      : typography(24, 87, 'Public project data is unavailable.', { size: 14, fill: c.silver })));
}

export function strengths(material, box, profile) {
  const list = profile.strengths.map((item, i) => listEntry(material, 24, 88 + i * 25,
    item, null, { size: 13.5 })).join('');
  return glassCard(material, box, heading(material, 'Strengths', 'prism') + list);
}

export function achievements(material, box, profile) {
  const list = profile.milestones.map((item, i) => {
    const narrow = box.w < 300 && item.length > 27;
    const label = narrow ? item.split(' ').slice(0,2).join(' ') : item;
    const detail = narrow ? item.split(' ').slice(2).join(' ') : null;
    return listEntry(material, 24, 91 + i * (box.w < 300 ? 60 : 34), label, detail, { symbol: 'star', size: 14 });
  }).join('');
  return glassCard(material, box, heading(material, 'Milestones', 'star') + list);
}

export function signature(def, material, box, profile) {
  const compact = compactCard(box);
  const clip = def('signature-clip', 'clipPath', {}, rect(1, 1, box.w - 2, box.h - 2, radius.panel));
  const glow = group(ribbon(def, material, compact ? 84 : box.w - 520, -27,
    compact ? 317 : 536, box.h + 31, compact ? .52 : .96), { 'clip-path': clip });
  const quote = compact && profile.signature.includes('. Automate')
    ? profile.signature.replace('. Automate', '.|Automate').split('|') : [profile.signature];
  return glassCard(material, box, glow + flare(32, compact ? 31 : 56, 12, material)
    + lines(55, compact ? 45 : 69, quote, {
      size: compact ? 21 : 29, family: fonts.signature, italic: true, fill: c.pearl,
    }, 26));
}

export { usableProjects };

