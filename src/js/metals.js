// metals.js — Planetary metal symbol definitions and SVG path generators

export const METALS = {
  sun:     { symbol: '☉', name: 'Gold',        planet: 'Sun',     color: '#ffd700', element: 'fire' },
  moon:    { symbol: '☽', name: 'Silver',      planet: 'Moon',    color: '#c0c8d0', element: 'water' },
  mars:    { symbol: '♂', name: 'Iron',        planet: 'Mars',    color: '#cc3322', element: 'fire' },
  venus:   { symbol: '♀', name: 'Copper',      planet: 'Venus',   color: '#b87333', element: 'earth' },
  mercury: { symbol: '☿', name: 'Quicksilver', planet: 'Mercury', color: '#aaaaaa', element: 'air' },
  jupiter: { symbol: '♃', name: 'Tin',         planet: 'Jupiter', color: '#8899aa', element: 'air' },
  saturn:  { symbol: '♄', name: 'Lead',        planet: 'Saturn',  color: '#444455', element: 'earth' },
};

// Returns a normalized tint vec3 for use as u_metal_tint in the shader
export function metalTint(key) {
  const m = METALS[key];
  if (!m) return [0.5, 0.5, 0.5];
  const hex = m.color;
  return [
    parseInt(hex.slice(1,3),16)/255,
    parseInt(hex.slice(3,5),16)/255,
    parseInt(hex.slice(5,7),16)/255,
  ];
}

// Draw the classical alchemical symbol for each planet/metal as inline SVG paths
export function drawMetalSymbol(svgEl, key) {
  svgEl.innerHTML = '';
  const m = METALS[key];
  if (!m) return;
  const ns = 'http://www.w3.org/2000/svg';
  const col = m.color;
  const cx = 100, cy = 100;

  const circle = (x, y, r) => {
    const el = document.createElementNS(ns, 'circle');
    el.setAttribute('cx', x); el.setAttribute('cy', y); el.setAttribute('r', r);
    el.setAttribute('fill', 'none'); el.setAttribute('stroke', col); el.setAttribute('stroke-width', '2.5');
    return el;
  };
  const line = (x1, y1, x2, y2) => {
    const el = document.createElementNS(ns, 'line');
    el.setAttribute('x1', x1); el.setAttribute('y1', y1);
    el.setAttribute('x2', x2); el.setAttribute('y2', y2);
    el.setAttribute('stroke', col); el.setAttribute('stroke-width', '2.5');
    return el;
  };
  const path = (d) => {
    const el = document.createElementNS(ns, 'path');
    el.setAttribute('d', d); el.setAttribute('fill', 'none');
    el.setAttribute('stroke', col); el.setAttribute('stroke-width', '2.5');
    return el;
  };

  switch(key) {
    case 'sun': // circle with dot
      svgEl.appendChild(circle(cx, cy, 40));
      svgEl.appendChild(circle(cx, cy, 4));
      break;
    case 'moon': // crescent
      svgEl.appendChild(path(`M ${cx+20} ${cy-38} A 40 40 0 1 0 ${cx+20} ${cy+38} A 28 28 0 1 1 ${cx+20} ${cy-38}`));
      break;
    case 'mars': // circle + arrow
      svgEl.appendChild(circle(cx-10, cy+10, 30));
      svgEl.appendChild(line(cx+14, cy-14, cx+40, cy-40));
      svgEl.appendChild(path(`M ${cx+28} ${cy-40} L ${cx+40} ${cy-40} L ${cx+40} ${cy-28}`));
      break;
    case 'venus': // circle + cross below
      svgEl.appendChild(circle(cx, cy-20, 32));
      svgEl.appendChild(line(cx, cy+12, cx, cy+52));
      svgEl.appendChild(line(cx-18, cy+36, cx+18, cy+36));
      break;
    case 'mercury': // circle + horns + cross
      svgEl.appendChild(circle(cx, cy, 22));
      svgEl.appendChild(path(`M ${cx-18} ${cy-18} Q ${cx} ${cy-52} ${cx+18} ${cy-18}`));
      svgEl.appendChild(line(cx, cy+22, cx, cy+50));
      svgEl.appendChild(line(cx-16, cy+36, cx+16, cy+36));
      break;
    case 'jupiter': // stylized 4
      svgEl.appendChild(path(`M ${cx+20} ${cy-40} L ${cx+20} ${cy+40} M ${cx-22} ${cy} L ${cx+38} ${cy} M ${cx-22} ${cy} L ${cx-22} ${cy-26} Q ${cx-22} ${cy-42} ${cx-6} ${cy-42} Q ${cx+14} ${cy-42} ${cx+14} ${cy-26} L ${cx+14} ${cy}`));
      break;
    case 'saturn': // stylized h with cross
      svgEl.appendChild(path(`M ${cx-10} ${cy-40} L ${cx-10} ${cy+40} M ${cx-10} ${cy-5} Q ${cx+30} ${cy-30} ${cx+28} ${cy+8} Q ${cx+26} ${cy+32} ${cx-10} ${cy+20}`));
      svgEl.appendChild(line(cx-22, cy-32, cx+2, cy-32));
      break;
  }
}
