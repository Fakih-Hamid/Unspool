// Cork investigation board: pinned index cards linked with red thread.
// Drag a card or the background to move, scroll to zoom.
import { esc } from './markup.js';

export const TYPE_META = {
  pseudo: { color: '#1d7a3d', label: 'Username' },
  email: { color: '#1d4fc4', label: 'Email' },
  account: { color: '#6a3fb5', label: 'Account' },
  place: { color: '#d86f00', label: 'Place' },
  person: { color: '#c81f78', label: 'Person' },
  info: { color: '#6d6d6d', label: 'Info' },
  file: { color: '#a81b24', label: 'File' },
  date: { color: '#0e7c86', label: 'Date' },
};

const NODE_W = 190, NODE_H = 60;
const tilt = (id) => { let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) | 0; return ((Math.abs(h) % 50) - 25) / 10; };
const wrap = (t, n) => { if (t.length <= n) return [t]; const i = t.lastIndexOf(' ', n); const k = i > 8 ? i : n; const rest = t.slice(k).trim(); return [t.slice(0, k), rest.length > n ? rest.slice(0, n - 1) + '…' : rest]; };

function edgePath(a, b) {
  // thread stretched between two pins, with a slight sag
  const x1 = a.x + NODE_W / 2, y1 = a.y + 9, x2 = b.x + NODE_W / 2, y2 = b.y + 9;
  const sag = Math.min(40, Math.hypot(x2 - x1, y2 - y1) * 0.12);
  return `M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + sag}, ${x2} ${y2}`;
}

/** Returns the parents actually on the board (walks up the ancestors if needed). */
export function presentParents(sc, st, clueId) {
  const out = new Set();
  const walk = (id, depth = 0) => {
    const c = sc.clues[id];
    if (!c || depth > 10) return;
    for (const p of c.from) {
      if (p === 'root' || st.pinned.includes(p)) out.add(p);
      else walk(p, depth + 1);
    }
  };
  walk(clueId);
  if (!out.size) out.add('root');
  return [...out];
}

export function placeNode(sc, st, clueId) {
  const parents = presentParents(sc, st, clueId).map((p) => st.nodes.find((n) => n.id === p)).filter(Boolean);
  const base = parents.sort((a, b) => b.y - a.y)[0] || { id: 'root', x: 0, y: 0 };
  const y = base.y + NODE_H + 50;
  // find the nearest free slot under the parent, alternating right / left
  const free = (x) => !st.nodes.some((n) => Math.abs(n.x - x) < NODE_W + 16 && Math.abs(n.y - y) < NODE_H + 10);
  let x = base.x;
  for (let k = 1; !free(x) && k < 40; k++) x = base.x + Math.ceil(k / 2) * (NODE_W + 20) * (k % 2 ? 1 : -1);
  st.nodes.push({ id: clueId, x: Math.round(x), y: Math.round(y), parent: base.id });
}

export class Board {
  constructor(el, { sc, st, onSelect, onChange }) {
    Object.assign(this, { el, sc, st, onSelect, onChange });
    this.sel = null;
    this.view = null;
    this.render();
  }

  info(id) {
    if (id === 'root') return { ...this.sc.seed, status: 'confirme' };
    const c = this.sc.clues[id];
    return { id, ...c, status: this.st.status[id] || c.status };
  }

  fit(focusId) {
    const ns = this.st.nodes;
    const minX = Math.min(...ns.map((n) => n.x)) - 30, maxX = Math.max(...ns.map((n) => n.x)) + NODE_W + 30;
    const minY = Math.min(...ns.map((n) => n.y)) - 40, maxY = Math.max(...ns.map((n) => n.y)) + NODE_H + 40;
    const r = this.el.getBoundingClientRect();
    const cw = r.width || 400, ch = r.height || 400;
    const MIN_SCALE = this.minScale || 0.8; // below this, text becomes unreadable
    let w = Math.max(maxX - minX, cw / 1.4), h = Math.max(maxY - minY, ch / 1.4);
    const scale = Math.min(cw / w, ch / h);
    if (scale >= MIN_SCALE) {
      const k = Math.max(w / cw, h / ch); w = cw * k; h = ch * k;
      this.view = { x: (minX + maxX) / 2 - w / 2, y: (minY + maxY) / 2 - h / 2, w, h };
    } else {
      const f = ns.find((n) => n.id === focusId) || ns[ns.length - 1];
      w = cw / MIN_SCALE; h = ch / MIN_SCALE;
      this.view = { x: f.x + NODE_W / 2 - w / 2, y: f.y + NODE_H / 2 - h / 2, w, h };
    }
  }

  render() {
    if (!this.view) this.fit();
    const { st } = this;
    const pos = Object.fromEntries(st.nodes.map((n) => [n.id, n]));
    const edges = [];
    for (const n of st.nodes) {
      if (n.id === 'root') continue;
      for (const p of presentParents(this.sc, st, n.id)) if (pos[p]) edges.push([pos[p], n]);
    }
    const v = this.view;
    const cards = st.nodes.map((n) => {
      const i = this.info(n.id);
      const m = TYPE_META[i.type] || TYPE_META.info;
      const hyp = i.status === 'hypothese';
      const [l1, l2] = wrap(i.label, 24);
      return `<g class="node" data-id="${n.id}" transform="translate(${n.x},${n.y}) rotate(${tilt(n.id)} ${NODE_W / 2} ${NODE_H / 2})" style="cursor:pointer">
        <rect x="2" y="4" width="${NODE_W}" height="${NODE_H}" fill="rgba(40,20,0,.35)"/>
        <rect width="${NODE_W}" height="${NODE_H}" fill="${hyp ? '#fff3a8' : '#fffef9'}" stroke="${this.sel === n.id ? '#1d4fc4' : 'none'}" stroke-width="3"/>
        ${hyp ? '' : `<line x1="0" y1="20" x2="${NODE_W}" y2="20" stroke="#f1a3a8" stroke-width="1"/><line x1="0" y1="38" x2="${NODE_W}" y2="38" stroke="#cfe0f3"/>`}
        <rect x="0" y="0" width="6" height="${NODE_H}" fill="${m.color}"/>
        <text class="sub" x="14" y="16" style="fill:${m.color}">${m.label}</text>
        <text x="14" y="34">${esc(l1)}</text>${l2 ? `<text x="14" y="49">${esc(l2)}</text>` : ''}
        <g transform="translate(${NODE_W - (hyp ? 68 : 62)} 12) rotate(-6)"><rect x="-2" y="-9" width="${hyp ? 58 : 52}" height="13" fill="none" stroke="${hyp ? '#7b7b7d' : '#d0242f'}" stroke-width="1.4" rx="2"/>
          <text class="stamp-txt" x="${hyp ? 27 : 24}" y="1" text-anchor="middle" style="fill:${hyp ? '#7b7b7d' : '#d0242f'}">${hyp ? 'HYPOTHESIS' : 'CONFIRMED'}</text></g>
      </g>`;
    }).join('');
    const pins = st.nodes.map((n) => `<g class="pin" data-pin="${n.id}" transform="translate(${n.x + NODE_W / 2} ${n.y + 9})" pointer-events="none">
        <circle r="6.5" fill="#d0242f"/><circle r="6.5" fill="none" stroke="#7d1017" stroke-width="1"/><circle cx="-2" cy="-2" r="2" fill="#ff9aa0"/></g>`).join('');
    this.el.innerHTML = `
      <svg viewBox="${v.x} ${v.y} ${v.w} ${v.h}" xmlns="http://www.w3.org/2000/svg">
        ${cards}
        ${edges.map(([a, b]) => `<path class="edge thread" data-a="${a.id}" data-b="${b.id}" d="${edgePath(a, b)}"/>`).join('')}
        ${pins}
      </svg>`;
    this.bind();
  }

  bind() {
    const svg = this.el.querySelector('svg');
    const toWorld = (e) => {
      const r = svg.getBoundingClientRect();
      const s = Math.max(this.view.w / r.width, this.view.h / r.height);
      const ox = (r.width * s - this.view.w) / 2, oy = (r.height * s - this.view.h) / 2;
      return { x: this.view.x - ox + (e.clientX - r.left) * s, y: this.view.y - oy + (e.clientY - r.top) * s, s };
    };
    let drag = null;
    svg.addEventListener('pointerdown', (e) => {
      const g = e.target.closest('.node');
      const p = toWorld(e);
      if (g) {
        const n = this.st.nodes.find((x) => x.id === g.dataset.id);
        drag = { type: 'node', n, dx: p.x - n.x, dy: p.y - n.y, moved: false, g };
      } else drag = { type: 'pan', sx: e.clientX, sy: e.clientY, vx: this.view.x, vy: this.view.y, s: p.s };
      svg.setPointerCapture(e.pointerId);
      svg.classList.add('dragging');
    });
    svg.addEventListener('pointermove', (e) => {
      if (!drag) return;
      if (drag.type === 'node') {
        const p = toWorld(e);
        drag.n.x = Math.round(p.x - drag.dx); drag.n.y = Math.round(p.y - drag.dy);
        drag.moved = true;
        drag.g.setAttribute('transform', `translate(${drag.n.x},${drag.n.y}) rotate(${tilt(drag.n.id)} ${NODE_W / 2} ${NODE_H / 2})`);
        svg.querySelector(`[data-pin="${drag.n.id}"]`)?.setAttribute('transform', `translate(${drag.n.x + NODE_W / 2} ${drag.n.y + 9})`);
        const pos = Object.fromEntries(this.st.nodes.map((n) => [n.id, n]));
        svg.querySelectorAll(`.edge[data-a="${drag.n.id}"], .edge[data-b="${drag.n.id}"]`).forEach((el) => {
          el.setAttribute('d', edgePath(pos[el.dataset.a], pos[el.dataset.b]));
        });
      } else {
        this.view.x = drag.vx - (e.clientX - drag.sx) * drag.s;
        this.view.y = drag.vy - (e.clientY - drag.sy) * drag.s;
        svg.setAttribute('viewBox', `${this.view.x} ${this.view.y} ${this.view.w} ${this.view.h}`);
      }
    });
    const end = (e) => {
      if (!drag) return;
      if (drag.type === 'node') {
        if (!drag.moved) { this.sel = drag.n.id; this.onSelect?.(drag.n.id); }
        this.onChange?.();
        this.render();
      }
      drag = null;
      svg.classList.remove('dragging');
    };
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);
    svg.addEventListener('wheel', (e) => {
      e.preventDefault();
      const p = toWorld(e);
      const k = e.deltaY > 0 ? 1.1 : 0.9;
      const w = Math.min(4000, Math.max(250, this.view.w * k)), h = this.view.h * (w / this.view.w);
      this.view = { x: p.x - (p.x - this.view.x) * (w / this.view.w), y: p.y - (p.y - this.view.y) * (h / this.view.h), w, h };
      svg.setAttribute('viewBox', `${this.view.x} ${this.view.y} ${this.view.w} ${this.view.h}`);
    }, { passive: false });
  }
}
