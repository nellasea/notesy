/* Notesy Crisp Vector Icons, Illustrated Scenery & Brand Art */
window.Notesy = window.Notesy || {};

window.Notesy.Icons = (() => {
  const paths = {
    home: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5z"/>',
    search: '<circle cx="11" cy="11" r="7.5"/><path d="M20.5 20.5l-4.2-4.2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    wallet: '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 1 0 0 4h4v-4h-4z"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>',
    bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
    flame: '<path d="M12 2c1 4-2 6-2 10a4 4 0 0 0 8 0c0-3-2-5-2-8 2 1 5 4 5 9a9 9 0 1 1-18 0c0-4 3-7 5-9 0 2 1 3 2 3 0-2 1-4 2-5z"/>',
    arrowRight: '<path d="M5 12h14M13 5l7 7-7 7"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
    refresh: '<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
    droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
    gradCap: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    close: '<path d="M18 6L6 18M6 6l12 12"/>',
    wand: '<path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8L19 13M17.8 6.2L19 5M3 21l9-9M12.2 6.2L11 5"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>',
    gift: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
    plane: '<path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/>',
    feather: '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>',
    menu: '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>'
  };

  function get(name, size = 19, strokeWidth = 2) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`;
  }

  /* Living Illustrated Landscape Hero — Burgundy Velvet & Vanilla/Powdery Rose */
  function heroLandscape(isDark) {
    if (isDark) {
      return `
      <svg class="hero-scenery" viewBox="0 0 900 280" preserveAspectRatio="xMidYMax slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="skyDark" x1="0" y1="0" x2="900" y2="260" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#430B18"/>
            <stop offset="52%" stop-color="#7D3B51"/>
            <stop offset="100%" stop-color="#CFA0AC"/>
          </linearGradient>
          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#F5E9D0" stop-opacity="0.92"/>
            <stop offset="48%" stop-color="#DAA8B1" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#DAA8B1" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="900" height="280" fill="url(#skyDark)"/>
        <circle cx="96" cy="48" r="1.6" fill="#F5E9D0" opacity="0.78"/>
        <circle cx="174" cy="32" r="1.3" fill="#F5E9D0" opacity="0.62"/>
        <circle cx="290" cy="62" r="1.8" fill="#F5E9D0" opacity="0.78"/>
        <circle cx="430" cy="28" r="1.4" fill="#F2F2F2" opacity="0.7"/>
        <circle cx="540" cy="54" r="1.6" fill="#F5E9D0" opacity="0.72"/>
        <circle cx="670" cy="36" r="1.4" fill="#F5E9D0" opacity="0.7"/>
        <circle cx="790" cy="64" r="1.8" fill="#F5E9D0" opacity="0.72"/>
        <circle cx="515" cy="92" r="68" fill="url(#moonGlow)"/>
        <path d="M518 68a24 24 0 1 0 22 33 19 19 0 1 1-22-33z" fill="#F5E9D0"/>
        <ellipse cx="220" cy="112" rx="85" ry="16" fill="#DAA8B1" opacity="0.22"/>
        <ellipse cx="705" cy="108" rx="95" ry="18" fill="#F5E9D0" opacity="0.16"/>
        <path d="M0 218 Q180 162 390 198 T900 184 L900 280 L0 280 Z" fill="#8C4B60" opacity="0.88"/>
        <path d="M0 232 Q250 188 500 222 T900 205 L900 280 L0 280 Z" fill="#5D2234"/>
        <path d="M0 250 Q220 224 460 246 T900 232 L900 280 L0 280 Z" fill="#3D0E1C"/>
        <rect x="330" y="198" width="18" height="14" rx="2" fill="#5D2234"/>
        <polygon points="327,199 339,189 351,199" fill="#8C4B60"/>
        <rect x="336" y="203" width="5" height="5" rx="1" fill="#F5E9D0"/>
      </svg>`;
    }

    /* Cherry Vibes Soft Strawberry-Cream Afternoon Hero */
    return `
    <svg class="hero-scenery" viewBox="0 0 900 280" preserveAspectRatio="xMidYMax slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="skyDay" x1="0" y1="0" x2="900" y2="260" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F7C5CD"/>
          <stop offset="46%" stop-color="#FCE4DF"/>
          <stop offset="100%" stop-color="#F5B5C0"/>
        </linearGradient>
        <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFFDF9" stop-opacity="0.98"/>
          <stop offset="48%" stop-color="#FCE3D8" stop-opacity="0.65"/>
          <stop offset="100%" stop-color="#F7C5CD" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="hillBack" x1="0" y1="160" x2="0" y2="280" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F2B1BC"/>
          <stop offset="100%" stop-color="#E58D9D"/>
        </linearGradient>
        <linearGradient id="hillFront" x1="0" y1="190" x2="0" y2="280" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#E893A2"/>
          <stop offset="100%" stop-color="#D46A7D"/>
        </linearGradient>
      </defs>
      <rect width="900" height="280" fill="url(#skyDay)"/>
      <!-- Creamy Peach-Pearl Sun -->
      <circle cx="515" cy="96" r="82" fill="url(#sunGlow)"/>
      <circle cx="515" cy="96" r="24" fill="#FFFDF8"/>
      <!-- Soft Shimmer Clouds -->
      <g fill="#FFFFFF" opacity="0.62">
        <ellipse cx="185" cy="76" rx="58" ry="15"/>
        <ellipse cx="215" cy="68" rx="34" ry="14"/>
        <ellipse cx="735" cy="84" rx="64" ry="15"/>
        <ellipse cx="765" cy="75" rx="36" ry="13"/>
      </g>
      <!-- Tiny Cherry-Vibes 4-Point Sparkles -->
      <path d="M402 48L405 55L412 58L405 61L402 68L399 61L392 58L399 55L402 48Z" fill="#DF7789" opacity="0.58"/>
      <path d="M625 56L627 61L632 63L627 65L625 70L623 65L618 63L623 61L625 56Z" fill="#FFFFFF" opacity="0.82"/>
      <path d="M126 142L128 147L133 149L128 151L126 156L124 151L119 149L124 147L126 142Z" fill="#DF7789" opacity="0.45"/>
      <!-- Layered Soft Strawberry-Cream Hills -->
      <path d="M0 212 Q185 158 395 196 T900 182 L900 280 L0 280 Z" fill="#F8CDD4" opacity="0.92"/>
      <path d="M0 230 Q260 186 520 220 T900 202 L900 280 L0 280 Z" fill="url(#hillBack)"/>
      <path d="M0 248 Q220 220 465 244 T900 228 L900 280 L0 280 Z" fill="url(#hillFront)"/>
    </svg>`;
  }

  /* Cute Notesy Vector Mascot */
  function mascot() {
    return `
    <svg width="164" height="146" viewBox="0 0 200 176" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="mPink" x1="20" y1="10" x2="180" y2="170" gradientUnits="userSpaceOnUse">
          <stop stop-color="#FF6B9D"/><stop offset="1" stop-color="#E11D62"/>
        </linearGradient>
        <linearGradient id="mSoft" x1="0" y1="0" x2="200" y2="176" gradientUnits="userSpaceOnUse">
          <stop stop-color="#FFE4EE"/><stop offset="1" stop-color="#FBCFE0"/>
        </linearGradient>
      </defs>
      <ellipse cx="104" cy="144" rx="76" ry="26" fill="url(#mSoft)"/>
      <path d="M40 138C40 100 66 80 104 80C142 80 168 100 168 138C168 152 146 158 104 158C62 158 40 152 40 138Z" fill="#FFE8F0"/>
      <rect x="16" y="72" width="46" height="24" rx="12" fill="#E11D62"/>
      <circle cx="30" cy="84" r="2.6" fill="#fff"/>
      <circle cx="39" cy="84" r="2.6" fill="#fff"/>
      <circle cx="48" cy="84" r="2.6" fill="#fff"/>
      <path d="M166 44L169 51L176 54L169 57L166 64L163 57L156 54L163 51L166 44Z" fill="#F43F7E"/>
      <circle cx="42" cy="46" r="5" fill="#FBCFE0"/>
      <circle cx="104" cy="54" r="34" fill="url(#mPink)"/>
      <circle cx="136" cy="56" r="14" fill="#F43F7E"/>
      <ellipse cx="100" cy="60" rx="28" ry="24" fill="#FFD1DC"/>
      <circle cx="88" cy="58" r="11" fill="#fff" stroke="#1F1219" stroke-width="2.5"/>
      <circle cx="114" cy="58" r="11" fill="#fff" stroke="#1F1219" stroke-width="2.5"/>
      <path d="M99 58H103" stroke="#1F1219" stroke-width="2.5"/>
      <circle cx="90" cy="59" r="4" fill="#1F1219"/>
      <circle cx="116" cy="59" r="4" fill="#1F1219"/>
      <circle cx="91.5" cy="57.5" r="1.4" fill="#fff"/>
      <circle cx="117.5" cy="57.5" r="1.4" fill="#fff"/>
      <ellipse cx="78" cy="68" rx="5" ry="3" fill="#FB71A0" opacity="0.65"/>
      <ellipse cx="122" cy="68" rx="5" ry="3" fill="#FB71A0" opacity="0.65"/>
      <path d="M96 71C98.5 74.5 103.5 74.5 106 71" stroke="#1F1219" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="68" y="92" width="72" height="48" rx="10" fill="#FFFFFF" stroke="#F43F7E" stroke-width="2.5"/>
      <path d="M104 106L106.4 112.6L113 115L106.4 117.4L104 124L101.6 117.4L95 115L101.6 112.6L104 106Z" fill="#E11D62"/>
      <rect x="58" y="138" width="92" height="9" rx="4.5" fill="#E11D62"/>
    </svg>`;
  }

  /* Notesy 3D Glossy Pin Logo Mark */
  function logoMark(size = 38) {
    return `<img src="icons/notesy-logo.png?v=12" alt="Notesy Logo" width="${size}" height="${size}" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit;" />`;
  }

  return { get, heroLandscape, mascot, logoMark };
})();
