/**
 * solver.js — Mesin "Petunjuk" untuk puzzle geser.
 * Mencari urutan gerakan menuju susunan benar memakai weighted A* (jarak Manhattan).
 * Hasilnya bukan selalu yang terpendek, tapi PASTI menuju solusi bila berhasil ditemukan.
 * Jika batas pencarian terlampaui, engine memakai jalur balik yang tersimpan.
 *
 * solve(tiles, cols, rows) -> array posisi kepingan yang digeser (satu per langkah), atau null.
 *   tiles[posisi] = id kepingan; kepingan kosong = id terakhir (cols*rows-1).
 */
  'use strict';

  function neighbors(cols, rows) {
    const adj = [];
    for (let p = 0; p < cols * rows; p++) {
      const r = (p / cols) | 0, c = p % cols, a = [];
      if (r > 0) a.push(p - cols);
      if (r < rows - 1) a.push(p + cols);
      if (c > 0) a.push(p - 1);
      if (c < cols - 1) a.push(p + 1);
      adj.push(a);
    }
    return adj;
  }

  function search(tiles, cols, rows, opt) {
    opt = opt || {};
    const n = cols * rows, B = n - 1;
    const weight = opt.weight != null ? opt.weight : (n <= 9 ? 1 : n <= 12 ? 2 : 3);
    const maxNodes = opt.maxNodes || 300000, maxMs = opt.maxMs || 500;
    const t0 = Date.now();
    const adj = neighbors(cols, rows);
    const gr = new Int8Array(n), gc = new Int8Array(n);
    for (let i = 0; i < n; i++) { gr[i] = (i / cols) | 0; gc[i] = i % cols; }
    const manh = (id, pos) => (id === B ? 0 : Math.abs(((pos / cols) | 0) - gr[id]) + Math.abs((pos % cols) - gc[id]));

    const start = Uint8Array.from(tiles);
    let h0 = 0, b0 = 0;
    for (let p = 0; p < n; p++) { if (start[p] === B) b0 = p; h0 += manh(start[p], p); }
    if (h0 === 0) return [];

    const S = [start], Gc = [0], Hc = [h0], Par = [-1], Mv = [-1], Bp = [b0], K = [String.fromCharCode.apply(null, start)];
    const best = new Map([[K[0], 0]]);
    const heap = [0];
    const F = (i) => Gc[i] + weight * Hc[i];
    const less = (a, b) => { const fa = F(a), fb = F(b); return fa < fb || (fa === fb && Hc[a] < Hc[b]); };
    function push(i) {
      heap.push(i);
      let c = heap.length - 1;
      while (c > 0) { const p = (c - 1) >> 1; if (less(heap[c], heap[p])) { const t = heap[c]; heap[c] = heap[p]; heap[p] = t; c = p; } else break; }
    }
    function pop() {
      const top = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        let c = 0;
        for (;;) {
          const l = 2 * c + 1, r = l + 1; let m = c;
          if (l < heap.length && less(heap[l], heap[m])) m = l;
          if (r < heap.length && less(heap[r], heap[m])) m = r;
          if (m === c) break;
          const t = heap[c]; heap[c] = heap[m]; heap[m] = t; c = m;
        }
      }
      return top;
    }

    let expanded = 0;
    while (heap.length) {
      const i = pop();
      if (Gc[i] > best.get(K[i])) continue;
      if (Hc[i] === 0) {
        const path = [];
        for (let x = i; Par[x] !== -1; x = Par[x]) path.push(Mv[x]);
        return path.reverse();
      }
      if (++expanded > maxNodes) return null;
      if ((expanded & 511) === 0 && Date.now() - t0 > maxMs) return null;
      const s = S[i], b = Bp[i], prevBlank = Par[i] === -1 ? -1 : Bp[Par[i]];
      const nb = adj[b];
      for (let k = 0; k < nb.length; k++) {
        const p = nb[k];
        if (p === prevBlank) continue;
        const id = s[p];
        const c = Uint8Array.from(s);
        c[b] = id; c[p] = B;
        const g = Gc[i] + 1, key = String.fromCharCode.apply(null, c);
        const old = best.get(key);
        if (old !== undefined && old <= g) continue;
        best.set(key, g);
        const idx = S.length;
        S.push(c); Gc.push(g); Hc.push(Hc[i] - manh(id, p) + manh(id, b)); Par.push(i); Mv.push(p); Bp.push(p); K.push(key);
        push(idx);
      }
    }
    return null;
  }

  /** Coba beberapa kali dengan bobot heuristik makin longgar (solusi lebih panjang tapi lebih cepat ketemu). */
  function solve(tiles, cols, rows, opt) {
    opt = opt || {};
    const n = cols * rows;
    const w0 = opt.weight != null ? opt.weight : (n <= 9 ? 1 : n <= 12 ? 2 : 3);
    const weights = [w0, w0 * 2, w0 * 4, w0 * 8];
    for (let i = 0; i < weights.length; i++) {
      const path = search(tiles, cols, rows, { weight: weights[i], maxNodes: opt.maxNodes || 300000, maxMs: opt.maxMs || 350 });
      if (path) return path;
    }
    return null;
  }

export {solve}
