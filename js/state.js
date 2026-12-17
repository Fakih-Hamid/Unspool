// Investigation state + local persistence (localStorage).

const KEY = (id) => `pivot.mission.${id}`;

export function freshState(sc) {
  return {
    id: sc.id,
    started: Date.now(),
    pinned: [],            // pinned clue ids, in order
    nodes: [{ id: 'root', x: 0, y: 0 }],
    status: {},            // id -> 'hypothese' | 'confirme' (user override)
    files: [],             // downloaded files
    samples: [],           // collected text excerpts (stylometry)
    joined: [],            // joined Discord servers
    visited: [],           // visited URLs
    hints: 0,
    notes: '',
    finished: null,        // { score, answers }
  };
}

export function loadState(sc) {
  try {
    const raw = localStorage.getItem(KEY(sc.id));
    if (raw) return { ...freshState(sc), ...JSON.parse(raw) };
  } catch { /* corrupted state: start over */ }
  return freshState(sc);
}

export function saveState(st) {
  try { localStorage.setItem(KEY(st.id), JSON.stringify(st)); } catch { /* stockage indisponible : on continue sans sauvegarde */ }
}

export function resetState(sc) {
  try { localStorage.removeItem(KEY(sc.id)); } catch { /* idem */ }
  return freshState(sc);
}

export function peekProgress(sc) {
  try {
    const raw = localStorage.getItem(KEY(sc.id));
    if (!raw) return null;
    const st = JSON.parse(raw);
    const done = sc.objectives.filter((o) => st.pinned.includes(o.clue)).length;
    return { done, total: sc.objectives.length, finished: st.finished };
  } catch { return null; }
}

let charterMem = false;
export const charterAccepted = () => { try { return charterMem || localStorage.getItem('pivot.charter') === '1'; } catch { return charterMem; } };
export const acceptCharter = () => { charterMem = true; try { localStorage.setItem('pivot.charter', '1'); } catch { /* idem */ } };
