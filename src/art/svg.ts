const icon = (body: string) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const line = (d: string) =>
  icon(`<path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`);

export const ICONS = {
  hazine: icon('<circle cx="12" cy="12" r="10" fill="#c98f2e"/><circle cx="12" cy="11.4" r="9.4" fill="#f3c95f"/><circle cx="12" cy="11.4" r="7" fill="none" stroke="#c98f2e" stroke-width="1.2"/><path d="M12 6.800l1.400 3 3.200.4-2.400 2.200.7 3.200-2.900-1.600-2.900 1.600.7-3.200-2.400-2.200 3.200-.4z" fill="#c98f2e"/>'),
  bilgi: icon('<circle cx="12" cy="12" r="3.4" fill="#4cc3ee"/><g fill="none" stroke="#2f9fd0" stroke-width="1.7"><ellipse cx="12" cy="12" rx="10" ry="4.200"/><ellipse cx="12" cy="12" rx="10" ry="4.200" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.200" transform="rotate(120 12 12)"/></g>'),
  iyilik: icon('<path d="M12 21C5 16 2 12.500 2 8.500 2 5.500 4.300 3.500 7 3.500c2 0 3.800 1.100 5 3 1.200-1.900 3-3 5-3 2.700 0 5 2 5 5 0 4-3 7.500-10 12.500z" fill="#37a86f"/><path d="M7 6.300c-1.500.2-2.300 1.200-2.300 2.600" fill="none" stroke="#c9f3da" stroke-width="1.700" stroke-linecap="round"/>'),
  insa: line('M14 4l6 6-3 3-6-6zM12.500 8.500L4 17l3 3 8.500-8.500'),
  defter: line('M6 3h11a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1zM9 8h6M9 12h6M9 16h3'),
  harita: line('M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14'),
  ogretmen: line('M3 5h18v11H3zM8 20l4-4 4 4M7 9h6M7 12h4'),
  yonetici: line('M4 21V9l8-5 8 5v12M4 21h16M9 21v-6h6v6M12 8.500v2'),
  ozet: line('M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14'),
  etkinlik: line('M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4z'),
  duello: line('M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3 5M17 6h3c0 3-1 5-3 5M12 14v4M8 20h8'),
  sesAcik: line('M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11'),
  sesKapali: line('M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5'),
  kapat: line('M6 6l12 12M18 6L6 18'),
  geri: line('M15 5l-7 7 7 7'),
  kilit: line('M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3'),
  tamam: line('M5 12.500l4.500 4.500L19 7.500'),
  yukari: line('M6 15l6-6 6 6'),
  asagi: line('M6 9l6 6 6-6'),
};
export type IconName = keyof typeof ICONS;

export const ALI_MUALLIM = `<svg viewBox="0 0 240 250" role="img" aria-label="Ali Muallim" class="ali">
<defs>
<linearGradient id="amR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#23888a"/><stop offset="1" stop-color="#114a55"/></linearGradient>
<radialGradient id="amF" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#f9d9b6"/><stop offset="1" stop-color="#e2a97c"/></radialGradient>
<linearGradient id="amB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d7dde0"/></linearGradient>
</defs>
<path d="M22 250c2-46 26-72 58-80h80c32 8 56 34 58 80z" fill="url(#amR)"/>
<path d="M84 168l36 82 36-82z" fill="#f4e8cd"/>
<path d="M80 168l32 82H95L66 174zM160 168l-32 82h17l29-76z" fill="#e9b44c"/>
<ellipse cx="56" cy="112" rx="11" ry="15" fill="#e2a97c"/><ellipse cx="184" cy="112" rx="11" ry="15" fill="#e2a97c"/>
<ellipse cx="120" cy="110" rx="65" ry="60" fill="url(#amF)"/>
<path d="M57 116c-4 34 10 66 34 84 10 8 20 20 29 32 9-12 19-24 29-32 24-18 38-50 34-84-8 14-22 18-34 16-10-2-20-6-29-6s-19 4-29 6c-12 2-26-2-34-16z" fill="url(#amB)"/>
<path d="M84 160c4 18 14 34 24 44M156 160c-4 18-14 34-24 44M120 168v46" stroke="#c4ccd0" stroke-width="2.500" fill="none" stroke-linecap="round"/>
<ellipse class="ali-mouth" cx="120" cy="151" rx="11" ry="5" fill="#8d4038"/>
<path d="M120 134c-10-5-30-4-42 10 14 6 32 4 42-2 10 6 28 8 42 2-12-14-32-15-42-10z" fill="#fff"/>
<g class="ali-eyes"><ellipse cx="93" cy="106" rx="14" ry="16" fill="#fff"/><ellipse cx="147" cy="106" rx="14" ry="16" fill="#fff"/>
<circle cx="95" cy="108" r="9.500" fill="#4a3226"/><circle cx="145" cy="108" r="9.500" fill="#4a3226"/>
<circle cx="98.500" cy="104" r="3.400" fill="#fff"/><circle cx="148.500" cy="104" r="3.400" fill="#fff"/></g>
<path d="M74 88c10-9 24-10 34-3M132 85c10-7 24-6 34 3" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none"/>
<path d="M112 120c0 9 4 13 8 13s8-4 8-13" fill="#d99a6c"/>
<circle cx="72" cy="126" r="9" fill="#ee9a80" opacity=".45"/><circle cx="168" cy="126" r="9" fill="#ee9a80" opacity=".45"/>
<path d="M84 46c4-30 20-40 36-40s32 10 36 40z" fill="#1f7a5a"/>
<path d="M50 76c-8-26 12-44 34-44 10-8 62-8 72 0 22 0 42 18 34 44-34-14-106-14-140 0z" fill="#fbf8f0"/>
<path d="M52 70c26-26 74-36 112-34M62 48c34-4 84 0 124 20M86 34c30 6 70 10 96 14" stroke="#d8d2c2" stroke-width="3" fill="none" stroke-linecap="round"/>
<circle cx="120" cy="54" r="8" fill="#e9b44c"/><circle cx="120" cy="54" r="4" fill="#23888a"/>
</svg>`;

export const CHILD = `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="#bfe6dc"/>
<path d="M16 100c2-22 16-30 34-30s32 8 34 30z" fill="#d9783f"/><circle cx="50" cy="46" r="27" fill="#f3c9a0"/>
<path d="M22 46c-3-24 12-34 28-34s31 10 28 34c-6-12-14-16-20-16-10 0-28 2-36 16z" fill="#4a3226"/>
<ellipse cx="40" cy="50" rx="5" ry="6.500" fill="#2c2a35"/><ellipse cx="60" cy="50" rx="5" ry="6.500" fill="#2c2a35"/><circle cx="41.700" cy="47.500" r="1.800" fill="#fff"/><circle cx="61.700" cy="47.500" r="1.800" fill="#fff"/>
<path d="M43 61c4 4 10 4 14 0" stroke="#9c4a3a" stroke-width="2.500" fill="none" stroke-linecap="round"/></svg>`;
