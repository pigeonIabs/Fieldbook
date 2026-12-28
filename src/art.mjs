// SPDX-License-Identifier: AGPL-3.0-only
// Original vector marks, controls. No external assets.
const paths = {
  search: "M17 17l5 5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0",
  save:"M3 3h14l4 4v14H3ZM7 3v6h9V3M7 21v-8h10v8",
  open: "M2 19V6a2 2 0 0 1 2-2h5l3 3h7a2 2 0 0 1 2 2v1M2 19l3-8h17l-3 9H3Z",
  download: "M12 3v12M7 10l5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4",
  file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8ZM14 2v6h6M8.5 14h7M12 10.5v7",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 5 2c-1 1-2 1.4-2 3M12 17v.05",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 8v.05M11 12h1v4h1",
  reset:"M3 4v6h6M3 10a9 9 0 1 1 .5 6",
  undo: "M9 5 3 11l6 6M3 11h10c5 0 8 3 8 8",
  redo: "M15 5l6 6-6 6M21 11H11c-5 0-8 3-8 8",
  check:"m4 12 5 5L20 6", minus:"M5 12h14", plus:"M12 5v14M5 12h14",
  close:"M5 5l14 14M5 19 19 5", down:"m6 9 6 6 6-6", next:"m9 6 6 6-6 6",
  back:"m15 6-6 6 6 6", forward:"M4 12h16m-6-6 6 6-6 6",
  lock:"M7.5 10V7a4.5 4.5 0 1 1 9 0v3M6 10h12a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 18 21H6a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 6 10ZM12 15v1.5",
  unlock:"M7.5 10V7a4.5 4.5 0 0 1 9 0M6 10h12a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 18 21H6a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 6 10ZM12 15v1.5",
  levels:"M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  story:"M5 22V3M5 4q4-3 8-1t8 0v11q-4 2-8 0t-8 1",
  tools:"M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z",
  player:"M4 21v-1a8 6 0 0 1 16 0v1M17 7a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z",
  pencil:"m4 15-1 6 6-1L21 8q2-2-1-5-2-2-4 0L4 15ZM14 5l5 5",
  menu:"M4 6h16M4 12h16M4 18h16",
  list:"M3 6h1m4 0h13M3 12h1m4 0h13M3 18h1m4 0h13",
  settings:"M3 7h4m4 0h10M3 17h10m5 0h3M7 5h4v4H7Zm6 10h5v4h-5Z",
  heart:"M12 21C5 15 2 12 2 8a5.5 5.5 0 0 1 10-3A5.5 5.5 0 0 1 22 8c0 4-3 7-10 13Z",
  target:"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  shield:"M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6",
  sparkle:"M10 3q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9Zm9-1v6m-3-3h6M19 16v4m-2-2h4",
  clock:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2",
  link:"M10 7l2-2c5-5 12 2 7 7l-3 3M14 17l-2 2c-5 5-12-2-7-7l3-3M8 16l8-8",
  layers:"m12 2 10 6-10 6L2 8ZM2 12l10 6 10-6M2 16l10 6 10-6"
};
// Eight white petals, a gold disk and a smile. Drawn at icon size for Fieldbook.
const flower = `<g stroke="none" fill="#fff">${Array.from({length:8},(_,i)=>
  `<ellipse cx="12" cy="5.3" rx="3.55" ry="5" transform="rotate(${i*45} 12 12)"/>`).join("")}
  <circle cx="12" cy="12" r="6.75" fill="#ffce31" stroke="#ed9e18" stroke-width=".65"/>
  <g fill="#372413"><ellipse cx="9.65" cy="10.35" rx="1" ry="1.8"/><ellipse cx="14.35" cy="10.35" rx="1" ry="1.8"/></g>
  <path d="M8.5 13.5C9.6 16.9 14.4 16.9 15.5 13.5" fill="none" stroke="#532511" stroke-width="1.4"/></g>`;
const colored = {
  flower, star:'<path d="M11 2.9q1-2 2 0l2.4 5.2 5.5.8q2.5.3.7 2l-4.1 4 .9 5.5q.4 2.1-1.5 1.1L12 18.8l-4.9 2.7q-1.9 1-1.5-1.1l.9-5.5-4.1-4q-1.8-1.7.7-2l5.5-.8Z" stroke="#cc8215" stroke-width="1.4" fill="#ffcd48"/>',
  token:'<circle cx="12" cy="12" r="10.3" stroke-width="1.4" stroke="#bc741d" fill="#ffbe3d"/><circle cx="12" cy="12" r="7.1" stroke-width="1.6" stroke="#ffe791" fill="#f7a934"/><path d="M12 8v8" stroke="#b97016" stroke-width="2.4"/>',
  badge:'<path fill="#ec785d" stroke="#b94d31" stroke-width="1" d="M5 13 3 22l5-2 3 2 2-9ZM19 13l2 9-5-2-3 2-2-9Z"/><circle cx="12" cy="9" r="7.5" stroke="#bf821e" stroke-width="1.4" fill="#ffcf64"/><path d="m9 9 2 2 4-4" stroke="#99541c"/>'
};
export function icon(key,size = 18) {
  return `<svg class="ico ico-${key}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${colored[key] ?? `<path d="${paths[key] || ""}"/>`}</svg>`;
}
