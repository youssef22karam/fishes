  const SXB = W / spanB, OXB = (-model.sMin / spanB) * W;
  const hp = (s: number) => model.halfPerim(clamp(s, model.sMin + 0.001, 0.999));
  const both = (fn: () => void) => {
    g.save(); g.setTransform(SXB, 0, 0, H / 2, OXB, 0); fn(); g.restore();
    g.save(); g.setTransform(SXB, 0, 0, -H / 2, OXB, H); fn(); g.restore();
  };
  const path = (pts: Pt[], ds = 0, dh = 0) => {
    g.beginPath();
    pts.forEach(([s, h], i) => (i ? g.lineTo(s + ds, h + dh) : g.moveTo(s + ds, h + dh)));
  };
  const dot = (s: number, h: number, r: number) => {
    g.beginPath();
    g.ellipse(s, h, r, Math.min(r / hp(s), 0.5), 0, 0, Math.PI * 2);
  };
  const lm = landmarks(model);
  const face = rayFace(model);
  const hasHeadMap = sp.plan === 'fish' && !sp.body.disc && !model.bent && sp.mouth.kind !== 'disc' && sp.HL >= 0.06;
  const scaledTrunk = sp.skin.scales > 0 && ['cycloid', 'ctenoid', 'ganoid'].includes(sp.skin.kind);
  both(() => {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    // Only stamp coarse head bump lines when the dedicated 1024px derivative headMap is absent (e.g. flatfishes / seahorses)
    if (!hasHeadMap) {
      if (lm.preop.length) {
        g.strokeStyle = 'rgba(188,188,188,0.28)'; g.lineWidth = 0.0035;
        path(lm.preop, -0.0025); g.stroke();
      }
      if (lm.maxUp.length) {
        g.fillStyle = 'rgba(176,176,176,0.32)';
        g.beginPath();
        lm.maxUp.forEach(([s, h], i) => (i ? g.lineTo(s, h) : g.moveTo(s, h)));
        for (let i = lm.maxLo.length - 1; i >= 0; i--) g.lineTo(lm.maxLo[i][0], lm.maxLo[i][1]);
        g.closePath(); g.fill();
      }
      for (const [sn, hn, rr] of lm.nares) {
        g.fillStyle = 'rgba(44,44,44,0.65)';
        dot(sn, hn, rr * 0.85); g.fill();
      }
    }
    if (!scaledTrunk) {
      g.fillStyle = 'rgba(84,84,84,0.42)';
      for (const [s, h] of lm.lat) { dot(s, h, 0.00095); g.fill(); }
    }
    // batoid ventral face: raised lips around a deep cleft, nostril pits under a fleshy curtain, gill-slit grooves
    if (face.curtain.length) {
      g.fillStyle = 'rgba(176,176,176,0.6)';
      g.beginPath(); face.curtain.forEach(([s, h], i) => (i ? g.lineTo(s, h) : g.moveTo(s, h))); g.closePath(); g.fill();
    }
    for (const o of face.nares) {
      g.fillStyle = 'rgba(200,200,200,0.7)';
      g.beginPath(); o.forEach(([s, h], i) => (i ? g.lineTo(s + 0.0012, h) : g.moveTo(s + 0.0012, h))); g.closePath(); g.fill();
      g.fillStyle = 'rgba(24,24,24,0.95)';
      g.beginPath(); o.forEach(([s, h], i) => (i ? g.lineTo(s, h) : g.moveTo(s, h))); g.closePath(); g.fill();
    }
    if (face.mouth.length) {
      g.fillStyle = 'rgba(214,214,214,0.85)';
      ribbon(g, face.mouth, 0.0085, hp, 0.4); g.fill();
      g.fillStyle = 'rgba(16,16,16,0.95)';
      ribbon(g, face.mouth, 0.0028, hp, 0.5); g.fill();
    }
    for (const sl of face.slits) {
      g.fillStyle = 'rgba(206,206,206,0.75)';
      ribbon(g, sl.map(([s, h]) => [s - 0.0018, h] as Pt), 0.003, hp, 0.3); g.fill();
      g.fillStyle = 'rgba(30,30,30,0.9)';
      ribbon(g, sl, 0.0019, hp, 0.3); g.fill();
    }
  });
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  return tex;
}
