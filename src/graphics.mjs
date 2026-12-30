const shapes = {
  windows: '<path stroke="none" fill="currentColor" d="M2 2h9v9H2zM13 2h9v9h-9zM2 13h9v9H2zM13 13h9v9h-9z"/>',
  github: `<path fill="currentColor" stroke="none" d="M12 .8a11.5 11.5 0 0 0-3.64 22.41c.57.1.78-.25.78-.55v-2.14c-3.2.69-3.87-1.36-3.87-1.36-.53-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.02 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.69 0-1.26.44-2.29 1.18-3.1-.12-.29-.51-1.47.11-3.06 0 0 .96-.31 3.16 1.18a10.9 10.9 0 0 1 5.75 0c2.19-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.77.12 3.06.73.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.4-5.25 5.68.41.36.78 1.06.78 2.14v3.14c0 .31.21.66.79.55A11.5 11.5 0 0 0 12 .8Z"/>`,
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.4" ry="9.5"/><path d="M3 12h18"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
  external: '<path d="M5 19 19 5M6 5h13v13"/>',
  play: '<circle cx="12" cy="12" r="9.5"/><path d="m10.2 8.6 5.4 3.4-5.4 3.4z" fill="currentColor" stroke-width="1.2"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  scan: '<path d="M3 8V4a1 1 0 0 1 1-1h4m8 0h4a1 1 0 0 1 1 1v4M3 16v4a1 1 0 0 0 1 1h4m8 0h4a1 1 0 0 0 1-1v-4M8 12h8m-4-4v8"/>',
  rect: '<rect x="3" y="5" width="18" height="14" rx="1"/>',
  oval: '<circle cx="12" cy="12" r="8.5"/>',
  arrow: '<path d="M4 20 20 4M10 4h10v10"/>',
  pen: '<path d="m4 15 12.2-12.2q1.4-1.4 2.8 0L21 5q1.4 1.4 0 2.8L9 20l-6 1 1-6Zm10-10 5 5"/>',
  text: '<path d="M4 7V4h16v3m-8-3v16m-4 0h8"/>',
  mosaic: `<path stroke="none" fill="currentColor" d="M3 3h6v6H3zm12 0h6v6h-6zm-6 6h6v6H9zm-6 6h6v6H3zm12 0h6v6h-6z"/>
    <path stroke="none" fill="currentColor" opacity=".4" d="M9 3h6v6H9zM3 9h6v6H3zm12 0h6v6h-6zm-6 6h6v6H9z"/>`,
  pin: '<path d="m14 3 7 7m-6-6-6 5-3 .2L4 11l9 9 1.8-2 .2-3 5-6M8.5 15.5 3 21"/>',
  ocr: '<path d="M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M8.5 8h7M12 8v8m-2 0h4"/>',
  camera: '<rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 6-3v10l-6-3z"/>',
  expand: '<path d="M4 9V4h5M15 4h5v5M4 15v5h5m6 0h5v-5M4 4l6 6m4 4 6 6m-16 0 6-6m4-4 6-6"/>',
  eraser: '<path d="m3 13 10-10a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3L11 21H8l-5-5a2 2 0 0 1 0-3zm5-5 8 8m-5 5h10"/>',
  book: '<path d="M5 3h14v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 19a2 2 0 0 1 2-2h14M8 7h6m-6 4h4"/>',
  keyboard: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M9 15h6"/>',
};

export function icon(name) {
  if (!Object.hasOwn(shapes, name)) throw Error(`Unknown icon: ${name}`);
  return `<svg class="icon ${name}" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${shapes[name]}</svg>`;
}

const tools = ['scan', 'rect', 'oval', 'arrow', 'pen', 'text', 'mosaic', 'pin'];

// Discrete swatches and a sampled center pixel, matching the hex readout.
function magnifier() {
  const colors = ['064a61', '075e70', '107681', '148994', '23a4a6', '35c9b9', '62ebc4', '85f7d6', 'acfbe6'];
  const samples = [
    '01110000111', '11111001122', '22221111223', '33332222334', '44444333445', '55555644556',
    '66777655667', '77888766778', '67778766788', '55677655677', '44556544566',
  ];
  return `<svg class="glass" viewBox="0 0 110 110" stroke="#07394f" stroke-opacity=".32">
    ${colors.map((color, i) => {
      const d = samples.flatMap((row, y) => [...row].map((cell, x) =>
        Number(cell) === i ? `M${x * 10} ${y * 10}h10v10h-10z` : '')).join('');
      return `<path fill="#${color}" d="${d}"/>`;
    }).join('')}
    <rect x="50" y="50" width="10" height="10" fill="none" stroke="white" stroke-opacity="1" stroke-width="2"/>
  </svg>`;
}

// A small interactive diagram, not a screenshot of a shipped desktop window.
export function preview(t) {
  return `<figure class="preview" data-tool="scan" aria-label="${t.artwork}">
    <div class="wallpaper" aria-hidden="true">
      <img src="/assets/sky.jpg" width="1254" height="1254" alt="" fetchpriority="high">
      <div class="selection">
        <span class="size">800 × 480</span>
        <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
        <svg class="markup" viewBox="0 0 400 240" fill="none" stroke="#ffe057" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
          <rect class="mark-rect" x="68" y="98" width="171" height="120" rx="2"/>
          <ellipse class="mark-oval" cx="181" cy="164" rx="94" ry="53" transform="rotate(-12 181 164)"/>
          <path class="mark-arrow" d="M285 59 199 152m4-30-4 30 28-6"/>
          <path class="mark-pen" d="M185 141C77 126 29 219 142 215S320 132 190 137Q156 138 129 154"/>
          <text class="mark-text" x="151" y="88" stroke="none" fill="#fff" font-size="32" font-weight="700">${t.annotation}</text>
        </svg>
        <span class="mark-mosaic"></span>
        <span class="mark-pin">${icon('pin')}${t.pinLabel}</span>
        <svg class="cursor" viewBox="0 0 32 38" fill="#162333" stroke="white" stroke-width="2.4" stroke-linejoin="round">
          <path d="M3 2.5 28.5 19l-11 2.5 6 11-5.8 3-5.5-11.4-7.1 8Z"/>
        </svg>
      </div>
    </div>
    <div class="loupe" aria-hidden="true">${magnifier()}<span>#62EBC4</span></div>
    <div class="toolbar" role="group" aria-label="${t.toolbox}" hidden>
      ${tools.map((name, i) => `<button type="button" data-effect="${name}" aria-label="${t.tools[i]}" aria-pressed="${i === 0}">${icon(name)}</button>`).join('')}
    </div>
  </figure>`;
}
