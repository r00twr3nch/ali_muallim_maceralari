// Cami çizimleri (5. Ünite "spot" bulmacası). Düz, yüzsüz çizim; insan figürü yok.
// Hedef konumları çizimin kutusuna göre yüzdedir (x soldan, y yukarıdan) ve
// src/content/unit5.ts içindeki CAMI_IC / CAMI_DIS kimlikleriyle eşleşir.

const TURQ = '#1f9c97';
const SKY = '#2fb3c4';
const GOLD = '#f0bd52';
const SAND = '#f1e4c8';
const STONE = '#e8dcc0';
const STONE_LINE = '#c9b07e';
const WOOD = '#c98a4b';
const WOOD_DARK = '#8a5a2b';
const WOOD_LIGHT = '#d79b5e';
const CLAY = '#b85c3c';

const arch = (x: number, bottom: number, w: number, top: number) =>
  `M${x} ${bottom}V${top + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${bottom}Z`;

/** Caminin içi: kıble duvarı, ortada mihrap, sağda minber, solda kürsü ve yüksekte mahfil. */
export const MOSQUE_INSIDE = `<svg viewBox="0 0 400 300" role="img" aria-label="Caminin içi" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="300" fill="${SAND}"/>
  <rect width="400" height="10" fill="#e2cfa5"/>
  <path d="${arch(140, 58, 20, 22)}" fill="${SKY}" stroke="${STONE_LINE}" stroke-width="3"/>
  <path d="${arch(320, 58, 20, 22)}" fill="${SKY}" stroke="${STONE_LINE}" stroke-width="3"/>
  <rect y="216" width="400" height="16" fill="${SKY}"/>
  <line x1="0" y1="224" x2="400" y2="224" stroke="${SAND}" stroke-width="3" stroke-dasharray="6 8"/>
  <rect y="232" width="400" height="68" fill="${CLAY}"/>
  <rect y="232" width="400" height="4" fill="#8f3f25"/>
  <g stroke="${GOLD}" stroke-width="2" opacity=".7"><line x1="0" y1="254" x2="400" y2="254"/><line x1="0" y1="276" x2="400" y2="276"/><line x1="0" y1="298" x2="400" y2="298"/></g>

  <!-- Mahfil: yüksekte balkon gibi bölüm -->
  <rect width="104" height="102" fill="#eadbb8"/>
  <rect x="0" y="66" width="106" height="5" fill="${WOOD_DARK}"/>
  <rect x="0" y="71" width="102" height="21" fill="${WOOD}"/>
  <g stroke="${WOOD_DARK}" stroke-width="2">${Array.from({ length: 10 }, (_, i) => `<line x1="${6 + i * 10}" y1="73" x2="${6 + i * 10}" y2="90"/>`).join('')}</g>
  <rect x="0" y="92" width="104" height="10" fill="#a86d36"/>
  <rect x="12" y="102" width="10" height="130" fill="${STONE}" stroke="${STONE_LINE}"/>
  <rect x="84" y="102" width="10" height="130" fill="${STONE}" stroke="${STONE_LINE}"/>
  <path d="M22 138Q53 110 84 138" fill="none" stroke="${STONE_LINE}" stroke-width="4"/>

  <!-- Vaaz kürsüsü: minberden alçak, rahleli -->
  <polygon points="100,232 116,232 116,206 108,206 108,219 100,219" fill="${WOOD_LIGHT}" stroke="${WOOD_DARK}"/>
  <rect x="116" y="188" width="48" height="44" fill="${WOOD}" stroke="${WOOD_DARK}" stroke-width="2"/>
  <rect x="120" y="196" width="40" height="28" fill="none" stroke="${GOLD}" stroke-width="2"/>
  <rect x="112" y="176" width="56" height="6" fill="#a86d36"/>
  <g stroke="${WOOD_DARK}" stroke-width="2">${[120, 130, 140, 150, 160].map((x) => `<line x1="${x}" y1="182" x2="${x}" y2="188"/>`).join('')}</g>
  <g stroke="${WOOD_DARK}" stroke-width="3" stroke-linecap="round"><line x1="131" y1="176" x2="149" y2="160"/><line x1="149" y1="176" x2="131" y2="160"/></g>
  <rect x="127" y="156" width="26" height="5" rx="2" fill="${TURQ}"/>

  <!-- Mihrap: kıbleyi gösteren niş -->
  <rect x="181" y="58" width="48" height="13" rx="3" fill="${TURQ}"/>
  <path d="M188 65q4-5 8 0t8 0 8 0 8 0 8 0" fill="none" stroke="${GOLD}" stroke-width="2"/>
  <path d="M175 232V120Q175 94 205 80Q235 94 235 120V232Z" fill="#e0c48a" stroke="#c9973f" stroke-width="3"/>
  <path d="M186 232V124Q186 106 205 96Q224 106 224 124V232Z" fill="${TURQ}"/>
  <path d="M190 124q7.5-10 15 0q7.5-10 15 0M194 138q5.5-8 11 0q5.5-8 11 0" fill="none" stroke="${GOLD}" stroke-width="2"/>
  <circle cx="205" cy="180" r="9" fill="none" stroke="${GOLD}" stroke-width="2"/>

  <!-- Minber: mihrabın sağında basamaklı yer -->
  <polygon points="280,118 280,232 344,232" fill="${WOOD_LIGHT}" stroke="${WOOD_DARK}" stroke-width="2"/>
  <line x1="280" y1="106" x2="346" y2="210" stroke="${WOOD_DARK}" stroke-width="4" stroke-linecap="round"/>
  <g stroke="${WOOD_DARK}" stroke-width="2">${[292, 304, 316, 328].map((x) => {
    const rail = 106 + (x - 280) * 1.576;
    const stair = 118 + (x - 280) * 1.781;
    return `<line x1="${x}" y1="${rail.toFixed(1)}" x2="${x}" y2="${stair.toFixed(1)}"/>`;
  }).join('')}</g>
  <circle cx="302" cy="204" r="12" fill="none" stroke="${GOLD}" stroke-width="3"/>
  <circle cx="302" cy="204" r="4" fill="${GOLD}"/>
  <rect x="252" y="104" width="28" height="128" fill="${WOOD}" stroke="${WOOD_DARK}" stroke-width="2"/>
  <path d="${arch(258, 152, 16, 124)}" fill="${WOOD_DARK}"/>
  <polygon points="248,104 284,104 266,66" fill="${SKY}" stroke="#1f7f86" stroke-width="2"/>
  <circle cx="266" cy="63" r="3.5" fill="${GOLD}"/>
  <path d="${arch(342, 232, 18, 186)}" fill="${WOOD}" stroke="${WOOD_DARK}" stroke-width="2"/>
  <polygon points="340,190 362,190 351,172" fill="${SKY}" stroke="#1f7f86" stroke-width="2"/>
</svg>`;

/** Caminin dışı: solda şerefeli minare, kubbeli yapı, önde son cemaat yeri, sağda avluda şadırvan. */
export const MOSQUE_OUTSIDE = `<svg viewBox="0 0 400 300" role="img" aria-label="Ulu Cami’nin dışı" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="300" fill="#d8f1f4"/>
  <g fill="#fff" opacity=".85"><ellipse cx="320" cy="44" rx="34" ry="11"/><ellipse cx="340" cy="36" rx="20" ry="10"/><ellipse cx="150" cy="30" rx="26" ry="8"/></g>
  <rect y="250" width="400" height="50" fill="#e9d6ac"/>
  <g stroke="${STONE_LINE}" stroke-width="2" opacity=".6"><line x1="0" y1="268" x2="400" y2="268"/><line x1="0" y1="286" x2="400" y2="286"/></g>

  <!-- Minare ve şerefe -->
  <rect x="64" y="204" width="32" height="46" fill="${STONE}" stroke="${STONE_LINE}" stroke-width="2"/>
  <rect x="70" y="58" width="20" height="148" fill="#efe4cb" stroke="${STONE_LINE}" stroke-width="2"/>
  <rect x="78" y="140" width="4" height="12" rx="2" fill="${TURQ}"/>
  <rect x="78" y="172" width="4" height="12" rx="2" fill="${TURQ}"/>
  <polygon points="68,106 92,106 86,116 74,116" fill="#d9c7a0" stroke="#b59a63"/>
  <rect x="60" y="98" width="40" height="8" fill="#d9c7a0" stroke="#b59a63"/>
  <rect x="62" y="88" width="36" height="10" fill="none" stroke="#b59a63" stroke-width="2"/>
  <g stroke="#b59a63" stroke-width="2">${[68, 74, 80, 86, 92].map((x) => `<line x1="${x}" y1="88" x2="${x}" y2="98"/>`).join('')}</g>
  <polygon points="68,58 92,58 80,16" fill="${SKY}" stroke="#1f7f86" stroke-width="2"/>
  <line x1="80" y1="16" x2="80" y2="7" stroke="${GOLD}" stroke-width="2"/>
  <circle cx="80" cy="7" r="3" fill="${GOLD}"/>

  <!-- Ana yapı ve kubbe -->
  <rect x="112" y="150" width="204" height="100" fill="#efe4cb" stroke="${STONE_LINE}" stroke-width="2"/>
  <path d="M114 150A14 14 0 0 1 142 150Z" fill="${SKY}" stroke="#1f7f86" stroke-width="2"/>
  <path d="M286 150A14 14 0 0 1 314 150Z" fill="${SKY}" stroke="#1f7f86" stroke-width="2"/>
  <rect x="158" y="130" width="112" height="22" fill="${STONE}" stroke="${STONE_LINE}" stroke-width="2"/>
  <g fill="${TURQ}">${[170, 190, 210, 230, 250].map((x) => `<path d="${arch(x, 148, 8, 134)}"/>`).join('')}</g>
  <path d="M157 132A57 57 0 0 1 271 132Z" fill="${SKY}" stroke="#1f7f86" stroke-width="2"/>
  <path d="M180 112A40 40 0 0 1 206 86" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/>
  <line x1="214" y1="75" x2="214" y2="60" stroke="${GOLD}" stroke-width="3"/>
  <circle cx="214" cy="57" r="4" fill="${GOLD}"/>
  <g fill="${TURQ}">${[150, 278].map((x) => `<path d="${arch(x, 182, 12, 160)}"/>`).join('')}</g>

  <!-- Son cemaat yeri: girişin önündeki revaklı bölüm -->
  <g fill="${SKY}" stroke="#1f7f86" stroke-width="2">${[169, 214, 259].map((x) => `<path d="M${x - 10} 188A10 10 0 0 1 ${x + 10} 188Z"/>`).join('')}</g>
  <rect x="120" y="188" width="188" height="10" fill="#d9c7a0" stroke="#b59a63"/>
  <rect x="122" y="198" width="184" height="52" fill="${STONE}" stroke="${STONE_LINE}" stroke-width="2"/>
  <g fill="${TURQ}">${[128, 173, 218, 263].map((x) => `<path d="${arch(x, 250, 36, 206)}"/>`).join('')}</g>
  <!-- Şadırvan: avluda abdest alınan yer -->
  <line x1="342" y1="232" x2="342" y2="206" stroke="${STONE_LINE}" stroke-width="4"/>
  <line x1="370" y1="232" x2="370" y2="206" stroke="${STONE_LINE}" stroke-width="4"/>
  <path d="M332 208Q356 184 380 208Z" fill="${SKY}" stroke="#1f7f86" stroke-width="2"/>
  <circle cx="356" cy="191" r="3" fill="${GOLD}"/>
  <rect x="336" y="230" width="40" height="20" rx="3" fill="${STONE}" stroke="${STONE_LINE}" stroke-width="2"/>
  <rect x="340" y="234" width="32" height="4" rx="2" fill="${SKY}"/>
  <g fill="#1f7f86">${[344, 352, 360, 368].map((x) => `<circle cx="${x}" cy="244" r="2"/>`).join('')}</g>
</svg>`;

/** İç görünümde hedefler (yüzde). Kimlikler CAMI_IC ile aynı. */
export const MOSQUE_INSIDE_SPOTS: Record<string, { x: number; y: number }> = {
  mahfil: { x: 13, y: 27 },
  kursu: { x: 35, y: 70 },
  mihrap: { x: 51, y: 47 },
  minber: { x: 75, y: 60 },
};

/** Dış görünümde hedefler (yüzde). Kimlikler CAMI_DIS ile aynı. */
export const MOSQUE_OUTSIDE_SPOTS: Record<string, { x: number; y: number }> = {
  serefe: { x: 20, y: 32 },
  minare: { x: 20, y: 58 },
  kubbe: { x: 53.5, y: 35 },
  soncemaat: { x: 53.5, y: 77 },
  sadirvan: { x: 89, y: 70 },
};
