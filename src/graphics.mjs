const shapes = {
  bulb: '<path d="M9 18h6M10 21h4M9 15c0-2-3.5-3.5-3.5-7a6.5 6.5 0 1 1 13 0c0 3.5-3.5 5-3.5 7zM10 8l2 2 2-2m-2 2v5"/>',
  question: '<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.4 2.7Q12 12.3 12 14m0 3h.01"/>',
  ruler: '<path d="m3 16 13-13 5 5-13 13zM6 13l2 2m1-5 3 3m0-6 2 2m1-5 3 3"/>',
  stack: '<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  scroll: '<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M9 8l3-3 3 3m-6 8 3 3 3-3M12 5v14"/>',
  download: '<path d="M4 15v4q0 2 2 2h12q2 0 2-2v-4M12 3v12m-5-5 5 5 5-5"/>',
  live: '<rect x="2" y="3" width="20" height="15" rx="3"/><path d="M9 22h6M6 11h3l2-4 3 7 2-3h2"/>',
  share: '<circle cx="5" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8 11 7-5M8 13l7 5"/>',
  pause: '<circle cx="12" cy="12" r="9.5"/><path d="M10 9v6m4-6v6" stroke-width="2.5"/>',
  replay: '<path d="M4 11a8 8 0 1 1 2 6M4 4v7h7"/>',
  office: '<rect x="2" y="7" width="20" height="14" rx="3"/><path d="M8 7V5q0-2 2-2h4q2 0 2 2v2M2 12q10 4 20 0M12 13v3"/>',
  study: '<path d="M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7"/>',
  code: '<path d="M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
  teach: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4M8 21h8M7 12l3-3 3 3 4-4"/>',
  magnify: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  down: '<path d="M12 4v16m-6-6 6 6 6-6"/>',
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
