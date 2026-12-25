// Desenha os cards (claro e escuro, fundo transparente) em profile/cards/ e escreve o README. Uso: node profile/render.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
const dir = new URL('./', import.meta.url);
const read = (p, enc) => readFileSync(new URL(p, dir), enc);
const cfg = JSON.parse(read('config.json', 'utf8'));
const icons = Object.fromEntries(JSON.parse(read('src/icons.json', 'utf8')).map((i) => [i.name, i.path]));
const portrait = JSON.parse(read('src/retrato.json', 'utf8'));
mkdirSync(new URL('cards/', dir), { recursive: true });

const RUBI = '#D00C50';
// "rubi" é a cor para texto: no escuro ela clareia para manter a leitura.
const themes = {
  light: { fg: '#1f2328', muted: '#59636e', line: '#d1d9e0', rubi: RUBI, empty: '#eff2f5', spark: '#F9DCE5', shades: ['#FBE6EC', '#F2AFC4', '#E87A9D', '#DC4075', '#D00C50', '#900C3E', '#4A0620'] },
  dark: { fg: '#f0f6fc', muted: '#9198a1', line: '#3d444d', rubi: '#F0386F', empty: '#161b22', spark: '#3a1224', shades: ['#FFE9F0', '#F7B4C9', '#EC7DA1', '#DF4078', '#C00B4A', '#820A37', '#4D0A26'] },
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const FONT = `@font-face{font-family:A;font-weight:400 800;src:url(data:font/woff2;base64,${read('src/archivo.woff2', 'base64')}) format("woff2")}`;
// Efeito de luz no nome enquanto o card está parado. Escolha com EFEITO=respirar|onda|varredura|brilho|espectro.
const EFEITO = process.env.EFEITO || cfg.efeito || '';
const LUZ = '#FF6A97';
const efeitos = {
  respirar: { css: `@keyframes e{0%,100%{fill:${RUBI}}50%{fill:${LUZ}}}`, dur: 3.2, delay: () => 0 },
  onda: { css: `@keyframes e{0%,100%{fill:${RUBI}}50%{fill:${LUZ}}}`, dur: 2.4, delay: (x) => x * 0.05 },
  varredura: { css: '', dur: 0, delay: () => 0 },
  brilho: { css: `@keyframes e{0%,88%,100%{fill:${RUBI}}93%{fill:#FFD0DF}}`, dur: 3.6, delay: (x, r) => r * 3.6 },
  espectro: { css: `@keyframes e{0%,100%{fill:${RUBI}}33%{fill:#FF3D7F}66%{fill:#B5179E}}`, dur: 4, delay: (x) => x * 0.07 },
};
const fx = efeitos[EFEITO];
const fxCss = fx && fx.dur ? `${fx.css}.q.e{animation:q 12s ease-out infinite backwards,e ${fx.dur}s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.q.e{animation:none}}` : '';
const fxSweep = EFEITO === 'varredura' ? '.w2{animation:w2 2.6s ease-in-out infinite}@keyframes w2{0%{transform:translateX(-160px)}100%{transform:translateX(560px)}}@media(prefers-reduced-motion:reduce){.w2{display:none}}' : '';

function card(name, w, h, label, draw) {
  for (const [mode, t] of Object.entries(themes)) writeFileSync(new URL(`cards/${name}-${mode}.svg`, dir), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}"><style>${FONT}text{font-family:A,sans-serif}.h{font-weight:800;letter-spacing:-.03em}.q,.n{transform-box:fill-box;transform-origin:center}.q{animation:q 12s ease-out infinite backwards}@keyframes q{0%{opacity:0;transform:scale(.3)}3%{opacity:1;transform:none}84%{opacity:1;transform:none}90%,100%{opacity:0;transform:scale(.3)}}.n{animation:n 12s ease-out infinite backwards}@keyframes n{0%{opacity:0;transform:scale(.3)}3%{opacity:1;transform:none}17%{opacity:1;transform:none}23%,100%{opacity:0;transform:scale(.3)}}.w{animation:w 12s ease-in-out infinite}@keyframes w{0%,24%{transform:translateX(-260px);opacity:0}27%{opacity:1}42%{transform:translateX(560px);opacity:1}45%,100%{transform:translateX(560px);opacity:0}}@media(prefers-reduced-motion:reduce){.q,.w{animation:none}.n,.w{display:none}}${fxCss}${fxSweep}</style>${draw(t)}</svg>`);
}
const text = (x, y, size, fill, s, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(s)}</text>`;
const sq = (x, y, s, fill, delay, cls = 'q') => `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${s}" height="${s}" fill="${fill}"${delay === undefined ? '' : ` class="${cls}" style="animation-delay:${delay.toFixed(2)}s"`}/>`;
const random = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Letras 7x11, traço de 2 quadradinhos. Para outro nome, desenhe aqui as que faltarem.
const glyph = {
  G: '.#####. ####### ##...## ##..... ##..... ##.#### ##.#### ##...## ##...## ####### .#####.',
  U: '##...## ##...## ##...## ##...## ##...## ##...## ##...## ##...## ##...## ####### .#####.',
  S: '.###### ####### ##..... ##..... ######. .###### .....## .....## .....## ####### ######.',
  T: '####### ####### ..###.. ..###.. ..###.. ..###.. ..###.. ..###.. ..###.. ..###.. ..###..',
  A: '.#####. ####### ##...## ##...## ##...## ####### ####### ##...## ##...## ##...## ##...##',
  V: '##...## ##...## ##...## ##...## ##...## ##...## ##...## .##.##. .##.##. ..###.. ..###..',
  O: '.#####. ####### ##...## ##...## ##...## ##...## ##...## ##...## ##...## ####### .#####.',
};
const GW = 7, GH = 11;

card('topo', 880, 336, `Retrato de Gustavo em quadradinhos. ${cfg.frase.join(' ')} ${cfg.cargo}, ${cfg.local}`, (t) => {
  const rnd = random(9), N = Math.sqrt(portrait.length), c = 320 / N;
  let out = portrait.map((lv, i) => { const x = 2 + (i % N) * c, y = 8 + Math.floor(i / N) * c; return lv < 0 ? sq(x, y, +(c * 0.87).toFixed(2), t.empty) : sq(x, y, +(c * 0.87).toFixed(2), t.shades[lv], (Math.floor(i / N) / N) * 1.2 + rnd() * 0.5); }).join('');
  const on = new Set(); [...cfg.nome].forEach((ch, i) => glyph[ch].split(' ').forEach((r, y) => [...r].forEach((b, x) => b === '#' && on.add(`${i * (GW + 1) + x + 1},${y + 1}`))));
  const cols = cfg.nome.length * (GW + 1) + 1, pitch = 518 / cols, size = pitch * 0.86;
  // Começa como um gráfico de contribuições aleatório; depois as letras acendem da esquerda para a direita e uma luz passa por elas.
  for (let x = 0; x < cols; x++) for (let y = 0; y < GH + 2; y++) { const lit = on.has(`${x},${y}`), X = 362 + x * pitch, Y = 8 + y * pitch, z = +size.toFixed(2); out += sq(X, Y, z, t.empty); if (rnd() < 0.42) out += sq(X, Y, z, t.shades[2 + Math.floor(rnd() * 4)], x * 0.012 + rnd() * 0.3, 'n'); if (lit) { const d = 2.4 + x * 0.03; out += fx && fx.dur ? `<rect x="${X.toFixed(2)}" y="${Y.toFixed(2)}" width="${z}" height="${z}" fill="${RUBI}" class="q e" style="animation-delay:${d.toFixed(2)}s,${(d + 1 + fx.delay(x, rnd())).toFixed(2)}s"/>` : sq(X, Y, z, RUBI, d); } }
  out += `<defs><linearGradient id="luz"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="nome"><rect x="362" y="8" width="518" height="${((GH + 2) * pitch).toFixed(2)}"/></clipPath></defs><g clip-path="url(#nome)"><rect class="w" x="362" y="8" width="140" height="${((GH + 2) * pitch).toFixed(2)}" fill="url(#luz)"/>${EFEITO === 'varredura' ? `<rect class="w2" x="362" y="8" width="110" height="${((GH + 2) * pitch).toFixed(2)}" fill="url(#luz)" style="animation-delay:5s;opacity:.8"/>` : ''}</g>`;
  return out + text(360, 186, 47.5, t.fg, cfg.frase[0], 'class="h"') + text(360, 235, 47.5, t.rubi, cfg.frase[1], 'class="h"') + text(362, 296, 20, t.fg, cfg.cargo, 'font-weight="600"') + text(362, 323, 17, t.muted, cfg.local);
});

Object.entries(cfg.secoes).forEach(([id, [label, a, b]], i) => card(`secao-${id}`, 880, 152, `${label}: ${a} ${b}`, (t) => `<path d="M0 9H880" stroke="${t.line}" stroke-width="2"/><rect y="28" width="36" height="25" fill="${RUBI}"/>${text(18, 46, 15, '#fff', `0${i + 1}`, 'font-weight="700" text-anchor="middle"')}${text(48, 46, 16, t.fg, label, 'font-weight="600"')}${text(-1, 102, 41, t.fg, a, 'class="h"')}${text(-1, 143, 41, t.rubi, b, 'class="h"')}`));

// Capa com fundo branco ganha uma versão escura em src/<id>-dark.webp, usada no tema escuro.
for (const p of cfg.projetos) card(`projeto-${p.id}`, 432, 378, `${p.nome}. ${p.texto} ${p.info}`, (t) => `<image href="data:image/webp;base64,${read(`src/${p.id}${t === themes.dark && existsSync(new URL(`src/${p.id}-dark.webp`, dir)) ? '-dark' : ''}.webp`, 'base64')}" x="1" y="1" width="430" height="269"/><path d="M1 270.5H431" stroke="${t.line}"/><rect x="1" y="1" width="430" height="370" fill="none" stroke="${t.line}" stroke-width="2"/>${text(16, 305, 25, t.fg, p.nome, 'class="h"')}${text(16, 331, 15.5, t.muted, p.texto)}${text(16, 355, 14.5, t.rubi, p.info, 'font-weight="600"')}`);

// Largura aproximada do texto na Archivo, só para distribuir os itens nas linhas.
const wide = (s) => [...s].reduce((n, c) => n + (/[MWm&]/.test(c) ? 14.5 : /[A-Z]/.test(c) ? 11.3 : /[ijlt.f ]/.test(c) ? 5.2 : 9.2), 0);
const rows = []; let top = 4;
for (const [area, items] of Object.entries(cfg.stack)) {
  let x = 160, line = 0; const placed = [];
  for (const n of items) { if (!icons[n]) throw new Error(`Falta o ícone de ${n}`); const w = 27 + wide(n) + 14; if (x + w > 890) { x = 160; line++; } placed.push([n, x, top + 34 + line * 36]); x += w; }
  const h = 56 + line * 36; rows.push([area, placed, top, h]); top += h;
}
card('stack', 880, top + 4, `Stack: ${Object.values(cfg.stack).flat().join(', ')}`, (t) => rows.map(([area, placed, y, h], i) => `${i ? `<path d="M0 ${y}H880" stroke="${t.line}"/>` : ''}${text(0, y + 35, 18, t.rubi, area, 'font-weight="700"')}${placed.map(([n, x, by]) => `<path transform="translate(${x} ${by - 15}) scale(.79)" d="${icons[n]}" fill="${t.fg}"/>${text(x + 27, by, 17, t.fg, n, 'font-weight="500"')}`).join('')}`).join(''));

card('contato', 880, 150, `${cfg.contato.join(' ')}`, () => { const rnd = random(5); let s = ''; for (let x = 0; x < 20; x++) for (let y = 0; y < 12; y++) if (rnd() < (x / 20) ** 1.6) s += sq(638 + x * 12, 4 + y * 12, 10.4, rnd() > 0.5 ? '#E0336D' : '#900C3E', rnd() * 1.5); return `<rect width="880" height="150" fill="${RUBI}"/>${s}${text(27, 76, 50, '#fff', cfg.contato[0], 'class="h"')}${text(30, 114, 19, '#fff', cfg.contato[1], 'font-weight="600" text-decoration="underline"')}`; });

const pic = (name, alt, w = '100%') => `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg"><img src="profile/cards/${name}-light.svg" width="${w}" alt="${esc(alt)}"></picture>`;
const sec = (id) => pic(`secao-${id}`, cfg.secoes[id].join(' · '));
writeFileSync(new URL('../README.md', dir), `<!-- Gerado por profile/render.mjs. Edite profile/config.json ou o próprio script. -->
${pic('topo', `Gustavo Henrique França. ${cfg.frase.join(' ')} ${cfg.cargo}, ${cfg.local}`)}

<p align="center"><b>Portfólio com os estudos de caso:</b> <a href="${cfg.site}">${new URL(cfg.site).host}</a></p>

${sec('sobre')}

Sou desenvolvedor full-stack e estudo Engenharia de Software na Campo Real. Começo pelo dado, testo o que quebra e escrevo código para quem vem depois. Hoje estou aprendendo Java/Spring.

${sec('projetos')}

<p align="center">
${cfg.projetos.map((p) => `<a href="${p.link}">${pic(`projeto-${p.id}`, `${p.nome}. ${p.texto} ${p.info}`, '49%')}</a>`).join('\n')}
</p>

**Código do Lumina:** [API](https://github.com/gustavoofranca/Lumina-influence-AI-BE) e [painel](https://github.com/gustavoofranca/Lumina-influence-AI-FE). **Mais projetos:** [Rental App](https://github.com/gustavoofranca/rental-app) e [Restaurant Management](https://github.com/gustavoofranca/restaurant-management-system).

${sec('stack')}

${pic('stack', `Stack: ${Object.values(cfg.stack).flat().join(', ')}`)}

<a href="${cfg.linkedin}">${pic('contato', cfg.contato.join(' '))}</a>

<details>
<summary>English</summary>

I'm Gustavo, a full-stack developer at K13 Web and a Software Engineering student at Campo Real, in Guarapuava, Brazil. I start with the data, test what can break and write code for whoever comes next. I'm currently learning Java/Spring.

**Portfolio:** [${new URL(cfg.site).host}/en](${cfg.site}/en)

- **[Lumina Influence AI](https://lumina.gustavofranca.tech):** SaaS for auditing influencer marketing, where no number appears without a source. My capstone project.
- **[Checkpoint](https://github.com/gustavoofranca/Checkpoint-NestJS):** game catalog API kept in sync with the Steam store, with reviews and personal libraries.
- **[Conexão Metodista](https://www.conexaometodista.com.br):** a Methodist community app, built as a pair in a university outreach project.
- **[Prime Edu](https://github.com/gustavoofranca/projeto-flutter-escola):** school app for students and teachers, built with Flutter.

</details>
`);
