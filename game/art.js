// Inline SVG art: the bell-keeper and every foe, drawn as glowing silhouettes
// against the flooded tower. No image files, no network.
export function keeperArt() {
  return `<svg viewBox="0 0 200 240" class="figure" aria-label="The Bell-Keeper">
    <ellipse cx="100" cy="228" rx="62" ry="10" fill="#0a2e3a" opacity="0.8"/>
    <path d="M100 30 L138 96 L150 214 L50 214 L62 96 Z" fill="#17475c" stroke="#39c6d8" stroke-width="3"/>
    <path d="M100 30 L138 96 L126 214 L74 214 L62 96 Z" fill="#1d5a73"/>
    <circle cx="100" cy="66" r="27" fill="#f2d5a7"/>
    <path d="M70 58 Q100 18 130 58 L122 40 Q100 26 78 40 Z" fill="#d8a83c"/>
    <circle cx="90" cy="66" r="4" fill="#17303c"/><circle cx="110" cy="66" r="4" fill="#17303c"/>
    <path d="M90 82 Q100 88 110 82" stroke="#17303c" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M62 110 Q30 140 34 176" stroke="#f2d5a7" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M138 110 Q168 132 164 162" stroke="#f2d5a7" stroke-width="13" fill="none" stroke-linecap="round"/>
    <g class="lantern-swing">
      <line x1="164" y1="162" x2="164" y2="178" stroke="#d8a83c" stroke-width="4"/>
      <rect x="146" y="178" width="36" height="42" rx="7" fill="#2b1d08" stroke="#ffd23c" stroke-width="3"/>
      <circle cx="164" cy="199" r="11" fill="#ffd23c"><animate attributeName="r" values="10;13;10" dur="1.6s" repeatCount="indefinite"/></circle>
    </g>
    <path d="M78 128 h44 M74 156 h52" stroke="#ffd23c" stroke-width="5" stroke-linecap="round"/>
    <circle cx="100" cy="142" r="8" fill="#ffd23c"/>
  </svg>`;
}

const SHAPES = {
  imp: (h) => `<path d="M100 34 Q150 60 142 128 Q136 196 100 206 Q64 196 58 128 Q50 60 100 34Z" fill="${h}" opacity="0.92"/>
    <circle cx="78" cy="104" r="11" fill="#06222e"/><circle cx="122" cy="104" r="11" fill="#06222e"/>
    <circle cx="81" cy="100" r="4" fill="#fff"/><circle cx="125" cy="100" r="4" fill="#fff"/>
    <path d="M76 146 Q100 166 124 146" stroke="#06222e" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="182" rx="30" ry="20" fill="#ffffff" opacity="0.35"/>
    <circle cx="66" cy="82" r="6" fill="#ffffff" opacity="0.5"/><circle cx="138" cy="96" r="5" fill="#ffffff" opacity="0.5"/>
    <path d="M60 138 Q34 150 30 176 M140 138 Q166 150 170 176" stroke="${h}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M84 152 l6 10 6-10 6 10 6-10" stroke="#06222e" stroke-width="4" fill="none" stroke-linejoin="round"/>
    <path d="M100 34 Q92 8 66 12 M100 34 Q112 6 136 16" stroke="${h}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="64" cy="14" r="9" fill="#bff3ff"/><circle cx="138" cy="18" r="9" fill="#bff3ff"/>`,
  crab: (h) => `<ellipse cx="100" cy="132" rx="66" ry="48" fill="${h}"/>
    <path d="M44 104 Q10 78 22 44 Q52 40 58 82Z" fill="${h}"/><path d="M156 104 Q190 78 178 44 Q148 40 142 82Z" fill="${h}"/>
    <circle cx="24" cy="46" r="10" fill="#ffd9c9"/><circle cx="176" cy="46" r="10" fill="#ffd9c9"/>
    <line x1="82" y1="92" x2="76" y2="58" stroke="${h}" stroke-width="8"/><line x1="118" y1="92" x2="124" y2="58" stroke="${h}" stroke-width="8"/>
    <circle cx="76" cy="54" r="11" fill="#fff"/><circle cx="124" cy="54" r="11" fill="#fff"/>
    <circle cx="76" cy="56" r="5" fill="#221108"/><circle cx="124" cy="56" r="5" fill="#221108"/>
    <path d="M52 168 l-26 22 M76 178 l-14 26 M148 168 l26 22 M124 178 l14 26" stroke="${h}" stroke-width="10" stroke-linecap="round"/>
    <path d="M72 138 h56" stroke="#5c2410" stroke-width="6" stroke-linecap="round"/>`,
  husk: (h) => `<path d="M100 22 L146 84 L138 212 L62 212 L54 84Z" fill="#3a3160" stroke="${h}" stroke-width="3"/>
    <ellipse cx="100" cy="74" rx="30" ry="36" fill="#e8e2ff"/>
    <ellipse cx="86" cy="70" rx="7" ry="11" fill="#241b45"/><ellipse cx="114" cy="70" rx="7" ry="11" fill="#241b45"/>
    <ellipse cx="100" cy="96" rx="10" ry="14" fill="#241b45"/>
    <path d="M64 150 Q100 128 136 150 M68 178 Q100 158 132 178" stroke="${h}" stroke-width="5" fill="none"/>
    <text x="52" y="52" font-size="30" fill="${h}">♪</text><text x="132" y="40" font-size="24" fill="${h}">♫</text>`,
  eel: (h) => `<path d="M36 196 Q20 110 84 84 Q150 58 142 20" stroke="#2e7d6b" stroke-width="34" fill="none" stroke-linecap="round"/>
    <path d="M36 196 Q20 110 84 84 Q150 58 142 20" stroke="#3fae8f" stroke-width="20" fill="none" stroke-linecap="round"/>
    <circle cx="146" cy="24" r="17" fill="${h}"><animate attributeName="r" values="15;19;15" dur="1.2s" repeatCount="indefinite"/></circle>
    <circle cx="104" cy="66" r="8" fill="#fff"/><circle cx="106" cy="67" r="4" fill="#0b2b22"/>
    <path d="M118 82 Q104 92 88 88" stroke="#0b2b22" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M58 150 l-24 10 22 12 M84 104 l-26 2 20 16" fill="#2e7d6b"/>`,
  mason: (h) => `<rect x="56" y="84" width="88" height="118" rx="16" fill="#4c5a43" stroke="${h}" stroke-width="3"/>
    <circle cx="100" cy="58" r="30" fill="#c9b896"/>
    <path d="M66 52 Q100 22 134 52 L134 40 Q100 14 66 40Z" fill="#6b7a5c"/>
    <circle cx="88" cy="58" r="4" fill="#20261c"/><circle cx="112" cy="58" r="4" fill="#20261c"/>
    <path d="M84 76 Q100 70 116 76" stroke="#20261c" stroke-width="4" fill="none"/>
    <path d="M56 110 h88 M56 142 h88 M84 84 v28 M116 112 v30 M84 142 v28" stroke="#33402c" stroke-width="5"/>
    <path d="M144 120 L182 92 l12 14 L156 140Z" fill="#a8b39a"/><rect x="170" y="76" width="12" height="26" rx="4" fill="#7a5a34" transform="rotate(38 176 89)"/>`,
  wraith: (h) => `<path d="M100 14 Q152 44 148 118 L138 214 L118 186 L100 218 L82 186 L62 214 L52 118 Q48 44 100 14Z" fill="#123c4d" stroke="${h}" stroke-width="3" opacity="0.96"/>
    <path d="M74 30 Q100 8 126 30 L132 74 Q100 58 68 74Z" fill="#d8a83c"/>
    <circle cx="100" cy="84" r="7" fill="#ffd23c"/>
    <ellipse cx="84" cy="104" rx="8" ry="13" fill="${h}"/><ellipse cx="116" cy="104" rx="8" ry="13" fill="${h}"/>
    <ellipse cx="100" cy="140" rx="13" ry="20" fill="#04141d" stroke="${h}" stroke-width="3"/>
    <path d="M58 150 Q28 168 34 196 M142 150 Q172 168 166 196" stroke="${h}" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.7"/>`,
  knight: (h) => `<path d="M58 76 h84 l10 128 H48Z" fill="#5a6474" stroke="${h}" stroke-width="3"/>
    <path d="M68 76 V44 Q100 20 132 44 V76Z" fill="#77828f" stroke="${h}" stroke-width="3"/>
    <rect x="80" y="52" width="40" height="9" rx="4" fill="#10161f"/>
    <path d="M100 20 Q128 2 150 18 Q122 22 108 38Z" fill="#39c6d8"/>
    <circle cx="100" cy="116" r="17" fill="#39c6d8" stroke="#d8f6ff" stroke-width="3"/>
    <path d="M62 148 h76 M66 176 h68" stroke="#39424f" stroke-width="6"/>
    <path d="M152 96 L186 190 l-14 6 L140 108Z" fill="#aeb8c6"/><path d="M48 96 L24 176 l16 8 20-74Z" fill="#46505e"/>`,
  cantor: (h) => `<path d="M100 8 L158 74 L170 222 H30 L42 74Z" fill="#2c2140" stroke="${h}" stroke-width="4"/>
    <path d="M62 34 Q100 2 138 34 L146 92 Q100 70 54 92Z" fill="#d8a83c"/>
    <circle cx="100" cy="98" r="10" fill="#ffd23c"><animate attributeName="r" values="9;12;9" dur="1.4s" repeatCount="indefinite"/></circle>
    <ellipse cx="100" cy="132" rx="34" ry="42" fill="#efe3ff"/>
    <ellipse cx="86" cy="124" rx="7" ry="12" fill="#241b45"/><ellipse cx="114" cy="124" rx="7" ry="12" fill="#241b45"/>
    <ellipse cx="100" cy="154" rx="12" ry="18" fill="#241b45"/>
    <path d="M44 140 Q8 128 12 96 M156 140 Q192 128 188 96" stroke="#efe3ff" stroke-width="13" fill="none" stroke-linecap="round"/>
    <text x="18" y="66" font-size="34" fill="${h}">♪</text><text x="156" y="56" font-size="28" fill="${h}">♫</text>
    <path d="M58 206 h84" stroke="${h}" stroke-width="6" stroke-linecap="round"/>`,
};

export function enemyArt(enemy) {
  const draw = SHAPES[enemy.shape] || SHAPES.imp;
  return `<svg viewBox="0 0 200 240" class="figure" aria-label="${enemy.name}">
    <ellipse cx="100" cy="228" rx="64" ry="10" fill="#0a2e3a" opacity="0.85"/>
    ${draw(enemy.hue)}
  </svg>`;
}

export function towerBackdrop() {
  return `<div class="backdrop" aria-hidden="true">
    <div class="arch arch-a"></div><div class="arch arch-b"></div><div class="arch arch-c"></div>
    <div class="hanging-bell bell-a">🔔</div><div class="hanging-bell bell-b">🔔</div>
    <div class="moon-window"></div>
    <div class="waterline"></div>
  </div>`;
}
