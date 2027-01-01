const P = {
  boot: '<path d="M4 16.5c0-3.4 1-6 2-10h4v6c0 1 .6 1.7 1.6 2.1l6.6 2.4c1 .4 1.8 1.1 1.8 2.2v.8H4z"/><path d="M8 20.5v-3M12 20.5v-2M16 20.5v-1.5"/>',
  bolt: '<path d="M13 2.5L5 13.5h5.5L10 21.5l8-11h-5.5z"/>',
  shield: '<path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z"/>',
  heart: '<path d="M12 20.5s-8-4.6-8-10.4A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 8 2.5c0 5.8-8 10.4-8 10.4z"/>',
  star: '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4-5.7-3.2-5.7 3.2 1.2-6.4L2.8 9.5l6.4-.8z"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3.5v1.5A3.5 3.5 0 0 0 7 11M17 6h3.5v1.5A3.5 3.5 0 0 1 17 11M12 14v4M8 21h8M9.5 18h5"/>',
  cart: '<path d="M3 4h2.5l2 11h11l2-8H7"/><circle cx="9.5" cy="19.5" r="1.2"/><circle cx="17" cy="19.5" r="1.2"/>',
  play: '<path d="M7 4.5v15l13-7.5z"/>',
  users: '<circle cx="8.500" cy="8" r="3.500"/><path d="M2 20c0-4 2.800-6.500 6.500-6.500S15 16 15 20"/><path d="M15.500 4.800a3.500 3.500 0 0 1 0 6.400M17.500 14c2.700.7 4.500 2.900 4.500 6"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  check: '<path d="M4.5 12.5l5 5 10-11"/>',
  sound: '<path d="M4 9.5v5h3.5l5 4v-13l-5 4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5v5h3.5l5 4v-13l-5 4z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>',
  gift: '<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M12 9v11M3.5 13h17M12 9c-2-4-6-3-5 0M12 9c2-4 6-3 5 0"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  back: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/>',
  shirt: '<path d="M8 3.5L3 6.5l2 4 2.5-1V20.5h9V9.5l2.5 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5l3.4 2.5-1.3 4h-4.2L8.6 10zM12 7.5V3M15.4 10l4.3-1.4M14.1 14l2.6 3.6M9.9 14l-2.6 3.6M8.6 10L4.3 8.6"/>',
  chevron: '<path d="M9 5.5l6.5 6.5L9 18.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  swap: '<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>',
  whistle: '<circle cx="9" cy="14" r="5"/><path d="M13 11l8-3v4l-5 1.5"/>',
};

export function icon(name, cls = '') {
  if (name === 'token') return `<svg class="ic coin ${cls}" viewBox="0 0 24 24"><path d="M12.00 0.20L14.29 1.96L17.12 1.37L18.42 3.95L21.23 4.64L21.28 7.53L23.50 9.37L22.30 12.00L23.50 14.63L21.28 16.47L21.23 19.36L18.42 20.05L17.12 22.63L14.29 22.04L12.00 23.80L9.71 22.04L6.88 22.63L5.58 20.05L2.77 19.36L2.72 16.47L0.50 14.63L1.70 12.00L0.50 9.37L2.72 7.53L2.77 4.64L5.58 3.95L6.88 1.37L9.71 1.96z" fill="#86efe4" stroke="#86efe4" stroke-width=".6" stroke-linejoin="round"/><circle cx="12" cy="12" r="9" fill="#0c857d"/><path d="M8.900 6.900V17.100M15.300 6.900L9.600 12L15.500 17.100" fill="none" stroke="#fff" stroke-width="2.900" stroke-linejoin="round"/></svg>`;
  if (name === 'coin') {
    return `<svg class="ic coin ${cls}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11.6" fill="#b06a00"/><circle cx="12" cy="11.7" r="11" fill="#ffb60d"/><circle cx="12" cy="12" r="8.7" fill="#131416"/><path d="M12.00 8.40L12.00 5.00M8.58 10.89L5.34 9.84M9.88 14.91L7.89 17.66M14.12 14.91L16.11 17.66M15.42 10.89L18.66 9.84" stroke="#ffc21a" stroke-width="1.1"/><path d="M12.00 7.90L8.10 10.73L9.59 15.32L14.41 15.32L15.90 10.73zM12.00 5.90L9.20 5.37L9.37 3.50L14.63 3.50L14.80 5.37zM6.20 10.11L4.83 12.62L3.10 11.87L4.73 6.87L6.56 7.28zM8.41 16.94L10.37 19.01L9.13 20.42L4.87 17.33L5.83 15.72zM15.59 16.94L18.17 15.72L19.13 17.33L14.87 20.42L13.63 19.01zM17.80 10.11L17.44 7.28L19.27 6.87L20.90 11.87L19.17 12.62z" fill="#ffc21a"/><path d="M4.1 7.400a9.900 9.900 0 0 1 8.900-5.300" fill="none" stroke="#fff3bf" stroke-width="1.1" stroke-linecap="round"/></svg>`;
  }
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[name] || ''}</svg>`;
}

