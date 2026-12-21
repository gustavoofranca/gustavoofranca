// Desenha os cards do perfil (claro e escuro) em profile/cards/. Uso: node profile/render.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const dir = new URL('./', import.meta.url);
const read = (p, enc) => readFileSync(new URL(p, dir), enc);
const cfg = JSON.parse(read('config.json', 'utf8'));
const icons = JSON.parse(read('src/icons.json', 'utf8'));
mkdirSync(new URL('cards/', dir), { recursive: true });

// Mesmos tokens do portfólio.
const themes = {
  dark: { bg: '#09090b', surface: '#131316', fg: '#fafafa', muted: '#a1a1aa', faint: '#8a8a96', line: '#27272a', accent: '#a78bfa', accent2: '#67e8f9', live: '#4ade80', a1: 0.42, a2: 0.26, grid: ['#17171b', '#221c36', '#31264f'] },
  light: { bg: '#fafafa', surface: '#ffffff', fg: '#18181b', muted: '#52525b', faint: '#62626c', line: '#e4e4e7', accent: '#7c3aed', accent2: '#0e7490', live: '#15803d', a1: 0.2, a2: 0.15, grid: ['#efeff2', '#e6defa', '#d8caf8'] },
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const font = (name, file) => `@font-face{font-family:${name};font-weight:400 600;src:url(data:font/woff2;base64,${read(file, 'base64')}) format("woff2")}`;
const MONO = font('M', 'src/jetbrains-mono.woff2');
const SANS = font('S', 'src/inter.woff2');

function card(name, w, h, label, draw, { sans = false, css = '' } = {}) {
  for (const [mode, t] of Object.entries(themes)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}"><style>${MONO}${sans ? SANS : ''}text{font-family:M,monospace}.s{font-family:S,sans-serif}${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<defs><clipPath id="c"><rect width="${w}" height="${h}" rx="12"/></clipPath></defs>
<g clip-path="url(#c)"><rect width="${w}" height="${h}" fill="${t.bg}"/>${draw(t, mode)}</g><rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="11.5" fill="none" stroke="${t.line}"/></svg>`;
    writeFileSync(new URL(`cards/${name}-${mode}.svg`, dir), svg);
  }
}
const bar = (t, w, title) => `<rect width="${w}" height="36" fill="${t.surface}"/><path d="M0 36.5H${w}" stroke="${t.line}"/>${['#ff5f57', '#febc2e', '#28c840'].map((c, i) => `<circle cx="${20 + i * 18}" cy="18" r="5" fill="${c}"/>`).join('')}<text x="84" y="22.5" font-size="12.5" fill="${t.faint}">${esc(title)}</text>`;
const aurora = (t, w, h) => `<defs><radialGradient id="a"><stop stop-color="#7c3aed" stop-opacity="${t.a1}"/><stop offset="1" stop-color="#7c3aed" stop-opacity="0"/></radialGradient><radialGradient id="b"><stop stop-color="#06b6d4" stop-opacity="${t.a2}"/><stop offset="1" stop-color="#06b6d4" stop-opacity="0"/></radialGradient></defs><ellipse cx="${w * 0.3}" cy="36" rx="${w * 0.42}" ry="${h * 0.62}" fill="url(#a)"/><ellipse cx="${w * 0.74}" cy="36" rx="${w * 0.36}" ry="${h * 0.55}" fill="url(#b)"/>`;

// 1. Cabeçalho: o nome aceso num gráfico de contribuições de 52 semanas.
const glyph = {
  A: '01110 10001 10001 11111 10001 10001 10001', E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01111 10000 10000 10011 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001', I: '11111 00100 00100 00100 00100 00100 11111',
  N: '10001 11001 10101 10011 10001 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110', R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110',
  V: '10001 10001 10001 10001 10001 01010 00100',
};
const COLS = 52, ROWS = 9;
const lit = new Set();
const start = Math.round((COLS - (cfg.nome.length * 6 - 1)) / 2);
[...cfg.nome].forEach((ch, i) => {
  if (!glyph[ch]) throw new Error(`Falta desenhar a letra ${ch} em glyph`);
  glyph[ch].split(' ').forEach((r, y) => [...r].forEach((b, x) => b === '1' && lit.add(`${start + i * 6 + x},${y + 1}`)));
});
card('header', 880, 300, `${cfg.nome}, ${cfg.cargo}, ${cfg.local}`, (t) => {
  let seed = 7, out = bar(t, 880, '~/gustavo') + `<g transform="translate(0 0)">${aurora(t, 880, 300)}</g>`;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) {
    const r = rnd(), px = 24.5 + x * 16, py = 62 + y * 16;
    out += `<rect x="${px}" y="${py}" width="13" height="13" rx="3" fill="${t.grid[r > 0.88 ? 2 : r > 0.7 ? 1 : 0]}"/>`;
    if (lit.has(`${x},${y}`)) out += `<rect class="on" style="animation-delay:${(0.3 + x * 0.045 + rnd() * 0.25).toFixed(2)}s" x="${px}" y="${py}" width="13" height="13" rx="3" fill="url(#g)"/>`;
  }
  return `<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="100" x2="780"><stop stop-color="${t.accent}"/><stop offset="1" stop-color="${t.accent2}"/></linearGradient></defs>${out}
<text x="25" y="250" font-size="19" font-weight="600" fill="${t.fg}"><tspan fill="${t.accent}">$ </tspan>${esc(cfg.cargo)}</text><text x="25" y="275" font-size="14" fill="${t.muted}">${esc(cfg.local)}</text>`;
}, { css: '.on{transform-box:fill-box;transform-origin:center;animation:p .5s cubic-bezier(.16,1,.3,1) backwards}@keyframes p{from{opacity:0;transform:scale(.2)}}' });

// 2. Sobre: git log.
card('sobre', 880, 62 + cfg.sobre.length * 34, `Sobre: ${cfg.sobre.map((s) => s.join(', ')).join('; ')}`, (t) => {
  const y = (i) => 68 + i * 34, n = cfg.sobre.length;
  return bar(t, 880, 'git log --graph') + `<path class="ln" pathLength="1" d="M31 ${y(0)}V${y(n - 1)}" stroke="${t.accent}" stroke-width="2" stroke-dasharray="1"/>` + cfg.sobre.map(([msg, when], i) => {
    const hash = createHash('sha1').update(msg).digest('hex').slice(0, 7);
    return `<g class="r" style="animation-delay:${(0.2 + i * 0.3).toFixed(1)}s"><circle cx="31" cy="${y(i)}" r="5" fill="${i ? t.accent : t.bg}" stroke="${t.accent}" stroke-width="2"/><text y="${y(i) + 5}" font-size="14.5" fill="${t.fg}"><tspan x="54" fill="${t.faint}">${hash}</tspan><tspan x="128">${i ? '' : `<tspan fill="${t.accent2}">(HEAD → main) </tspan>`}${esc(msg)}</tspan></text><text x="856" y="${y(i) + 5}" text-anchor="end" font-size="13" fill="${t.faint}">${esc(when)}</text></g>`;
  }).join('');
}, { css: '.ln{animation:d 2s ease-out backwards}@keyframes d{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}.r{animation:r .5s ease-out backwards}@keyframes r{from{opacity:0}}' });

// 3. Stack: 8 por linha.
card('stack', 880, 62 + Math.ceil(icons.length / 8) * 92, `Stack: ${icons.map((i) => i.name).join(', ')}`, (t, mode) => bar(t, 880, `ls ~/stack | wc -l   ${icons.length}`) + icons.map((ic, i) => {
  const x = 20 + (i % 8) * 106, y = 54 + Math.floor(i / 8) * 92;
  return `<g class="r" style="animation-delay:${(0.1 + i * 0.05).toFixed(2)}s"><rect x="${x}" y="${y}" width="98" height="82" rx="8" fill="${t.surface}" stroke="${t.line}"/><path transform="translate(${x + 36} ${y + 15}) scale(1.083)" d="${ic.path}" fill="${ic[mode]}"/><text x="${x + 49}" y="${y + 65}" text-anchor="middle" font-size="12.5" fill="${t.muted}">${esc(ic.name)}</text></g>`;
}).join(''), { css: '.r{animation:r .5s ease-out backwards}@keyframes r{from{opacity:0}}' });

// 4. Projetos: cada card é uma imagem dentro de um link.
for (const p of cfg.projetos) card(`projeto-${p.id}`, 432, 390, `${p.nome}: ${p.texto.join(' ')} ${p.tags.join(', ')}`, (t) => {
  let x = 20;
  const live = p.selo === 'no ar', sw = p.selo.length * 7.5 + (live ? 32 : 20);
  const tags = p.tags.map((g) => { const w = g.length * 7.5 + 18, o = `<rect x="${x}" y="346" width="${w}" height="25" rx="6" fill="${t.surface}" stroke="${t.line}"/><text x="${x + w / 2}" y="363" text-anchor="middle" font-size="12.5" fill="${t.muted}">${esc(g)}</text>`; x += w + 8; return o; }).join('');
  return `<image href="data:image/webp;base64,${read(`src/${p.id}.webp`, 'base64')}" width="432" height="237.6"/><path d="M0 238H432" stroke="${t.line}"/>
<text class="s" x="20" y="273" font-size="20" font-weight="600" fill="${t.fg}">${esc(p.nome)}</text><rect x="${412 - sw}" y="255" width="${sw}" height="24" rx="12" fill="${t.surface}" stroke="${t.line}"/>${live ? `<circle cx="${412 - sw + 14}" cy="267" r="4" fill="${t.live}"/>` : ''}<text x="402" y="271" text-anchor="end" font-size="12.5" fill="${live ? t.live : t.accent2}">${esc(p.selo)}</text>
${p.texto.map((l, i) => `<text class="s" x="20" y="${302 + i * 21}" font-size="15" fill="${t.muted}">${esc(l)}</text>`).join('')}${tags}`;
}, { sans: true });

// 5. Rodapé.
card('rodape', 880, 112, 'git push origin main. Everything up-to-date', (t) => `<text x="24" y="36" font-size="14.5" fill="${t.fg}"><tspan fill="${t.accent}">$ </tspan>git push origin main</text>${Array.from({ length: 52 }, (_, i) => `<rect class="r" style="animation-delay:${(0.2 + i * 0.04).toFixed(2)}s" x="${24.5 + i * 16}" y="51" width="13" height="13" rx="3" fill="url(#g)"/>`).join('')}<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="24" x2="856"><stop stop-color="${t.accent}"/><stop offset="1" stop-color="${t.accent2}"/></linearGradient></defs><text x="24" y="92" font-size="13.5" fill="${t.muted}">Everything up-to-date</text>`, { css: '.r{animation:r .3s ease-out backwards}@keyframes r{from{opacity:0}}' });

// README.
const pic = (name, alt, w = '100%') => `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg"><img src="profile/cards/${name}-light.svg" width="${w}" alt="${esc(alt)}"></picture>`;
writeFileSync(new URL('../README.md', dir), `<!-- Gerado por profile/render.mjs. Edite profile/config.json ou o próprio script. -->
${pic('header', `Gustavo Henrique França, ${cfg.cargo}, ${cfg.local}`)}

${pic('sobre', `Sobre mim: ${cfg.sobre.map((s) => s.join(', ')).join('; ')}`)}

${pic('stack', `Stack: ${icons.map((i) => i.name).join(', ')}`)}

### Projetos

<p align="center">
${cfg.projetos.map((p) => `<a href="${p.link}">${pic(`projeto-${p.id}`, `${p.nome}: ${p.texto.join(' ')}`, '49%')}</a>`).join('\n')}
</p>

**Código do Lumina:** [API](https://github.com/gustavoofranca/Lumina-influence-AI-BE) · [painel](https://github.com/gustavoofranca/Lumina-influence-AI-FE) &nbsp;|&nbsp; **Mais projetos:** [Rental App](https://github.com/gustavoofranca/rental-app) · [Restaurant Management](https://github.com/gustavoofranca/restaurant-management-system)

[![LinkedIn](https://img.shields.io/badge/LinkedIn-7c3aed?style=for-the-badge)](${cfg.linkedin})

<details>
<summary>English</summary>

I'm Gustavo, a full-stack developer at K13 Web and a Software Engineering student at Campo Real, in Guarapuava, Brazil. I'm currently learning Java/Spring. Ask me about React, TypeScript, Node.js or Python.

- **[Lumina Influence AI](https://lumina.gustavofranca.tech):** SaaS for auditing influencer marketing, where no number appears without a source. My capstone project.
- **[Checkpoint](https://github.com/gustavoofranca/Checkpoint-NestJS):** game catalog API kept in sync with the Steam store, with reviews and personal libraries.
- **[Conexão Metodista](https://www.conexaometodista.com.br):** a Methodist community app built as a pair in a university outreach project.
- **[Prime Edu](https://github.com/gustavoofranca/projeto-flutter-escola):** school app for students and teachers, built with Flutter.

</details>

${pic('rodape', 'git push origin main. Everything up-to-date')}
`);
