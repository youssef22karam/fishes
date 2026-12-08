  const ax = horseAxis(g), hs = headShape(g, ax);
  const pts: [number, number][] = [], back: [number, number][] = [];
  const N = 90;
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = ax.th(u), p = ax.pos(u), r = ax.rad(u);
    pts.push([p[0] + Math.sin(a) * r.rd, p[1] - Math.cos(a) * r.rd]);
    back.push([p[0] - Math.sin(a) * r.rv, p[1] + Math.cos(a) * r.rv]);
  }
  const head: [number, number][] = [], hb: [number, number][] = [];
  for (let i = 0; i <= 72; i++) {
    const a = hs.point(i / 72, 0), b = hs.point(i / 72, PI);
    head.push([a.x, a.y]); hb.push([b.x, b.y]);
  }
  const body = [...head, ...pts.slice(1), ...back.reverse(), ...hb.reverse().slice(1)];
  const leaves: [number, number][][] = [];
  const leaf = (x: number, y: number, dx: number, dy: number, len: number) => {
    const a: [number, number][] = [], b: [number, number][] = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, lw = len * (0.045 * Math.exp(-t * 7) + 0.16 * Math.sin(PI * t ** 1.35) ** 0.68 * (1 - 0.18 * Math.sin(t * PI * 4) ** 2));
      a.push([x + dx * len * t - dy * lw, y + dy * len * t + dx * lw]);
      b.push([x + dx * len * t + dy * lw, y + dy * len * t - dx * lw]);
    }
    leaves.push([...a, ...b.reverse()]);
  };
  if (isSeadragon(g) && g.fronds > 0.02) {
    const n = Math.round(lerp(5, 13, g.fronds));
    for (let i = 0; i < n; i++) {
      const u = lerp(0.05, 0.90, (i + 0.5) / n), a = ax.th(u), p = ax.pos(u), r = ax.rad(u), sd = i % 2 ? -1 : 1, rr = sd > 0 ? r.rd : r.rv;
      const nx = Math.sin(a) * sd, ny = -Math.cos(a) * sd, len = g.frondLen * lerp(1.12, 0.44, u);
      const dx = nx + Math.cos(a) * 0.4, dy = ny + Math.sin(a) * 0.4, dl = Math.hypot(dx, dy);
      leaf(p[0] + nx * rr * 0.8, p[1] + ny * rr * 0.8, dx / dl, dy / dl, len);
      if (g.form === 'leafy') {
        const ang = 0.32 * sd;
        const bx = (dx * Math.cos(ang) - dy * Math.sin(ang)) / dl, by = (dx * Math.sin(ang) + dy * Math.cos(ang)) / dl;
        leaf(p[0] + nx * rr * 0.8 + (dx / dl) * len * 0.35, p[1] + ny * rr * 0.8 + (dy / dl) * len * 0.35, bx, by, len * 0.62);
      }
    }
  }
  const uF = ax.uOfK(g.ringsT - 0.8), aF = ax.th(uF), pF = ax.pos(uF), rF = ax.rad(uF).rd;
  const fin: [number, number][] = [];
  for (let i = 0; i <= 10; i++) { const an = aF - PI / 2 + lerp(-0.78, 0.78, i / 10); fin.push([pF[0] + Math.sin(aF) * rF * 0.7 + Math.cos(an) * g.dorsalH, pF[1] - Math.cos(aF) * rF * 0.7 + Math.sin(an) * g.dorsalH]); }
  fin.push([pF[0] + Math.sin(aF) * rF * 0.5, pF[1] - Math.cos(aF) * rF * 0.5]);
  const all = [...body, ...leaves.flat(), ...fin];
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [x, y] of all) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const kx = Math.min((w - pad * 2) / (x1 - x0), (h - pad * 2) / (y1 - y0));
  const ox = (w - (x1 - x0) * kx) / 2, oy = (h - (y1 - y0) * kx) / 2;
  const X = (x: number) => ox + (x - x0) * kx, Y = (y: number) => oy + (y1 - y) * kx;
  const path = (p: [number, number][]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join('') + 'Z';
  const pair = (x: number, y: number) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`;
  const rings: string[] = [];
  for (let K = 1.25; K < ax.Ktot - 4; K += K < g.ringsT ? 1 : 2.5) {
    const u = ax.uOfK(K), a = ax.th(u), [x, y] = ax.pos(u), r = ax.rad(u);
    const nx = Math.sin(a), ny = -Math.cos(a), bow = (r.rd + r.rv) * 0.26;
    rings.push(`M${pair(x + nx * r.rd, y + ny * r.rd)}Q${pair(x + Math.cos(a) * bow, y + Math.sin(a) * bow)} ${pair(x - nx * r.rv, y - ny * r.rv)}`);
  }
  const e = hs.point(hs.eyeH, hs.phiE);
  return { body: path(body), rings, leaves: leaves.map(path), fin: path(fin), eye: { x: X(e.x), y: Y(e.y), r: Math.max(0.8, hs.er * kx) } };
}
