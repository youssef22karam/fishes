      if (!(ch instanceof THREE.Mesh) || (headStudy && !['head', 'eye'].includes(ch.name))) continue;
      const a = ch.geometry.getAttribute('position');
      for (let i = 0; i < a.count; i += Math.max(1, Math.floor(a.count / 1900))) {
        p.fromBufferAttribute(a, i).applyQuaternion(ch.quaternion).add(ch.position).applyQuaternion(fish.group.quaternion);
        fn(p.dot(right), p.dot(up), p.dot(dir));
      }
    }
  };
  scan((x, y) => { bounds[0] = Math.min(bounds[0], x); bounds[1] = Math.min(bounds[1], y); bounds[2] = Math.max(bounds[2], x); bounds[3] = Math.max(bounds[3], y); });
  const cx = (bounds[0] + bounds[2]) * 0.5, cy = (bounds[1] + bounds[3]) * 0.5;
  let dist = 0;
  scan((x, y, z) => { dist = Math.max(dist, z + Math.max(Math.abs(x - cx) / (tan * aspect * area.x * (jawStudy ? 0.81 : 1)), Math.abs(y - cy) / (tan * area.y))); });
  const tgt = right.multiplyScalar(cx).addScaledVector(up, cy);
  if (!headStudy && !jawStudy && !fc && (view === 'front' || view === 'portrait' || view === 'gills' || view === 'tail' || qs.has('focus'))) {
    const s = qs.has('focus') ? Number(qs.get('focus')) : view === 'tail' ? 1 + (model.sp.fins.caudal.len ?? 0.18) * 0.35 : view === 'gills' ? model.sp.HL : view === 'portrait' ? clamp(model.sp.HL * 0.45, 0.03, 0.4) : model.mouthTip.s;
    tgt.copy(model.local(Number.isFinite(s) ? s : model.mouthTip.s, view === 'front' ? model.mouthTip.y : 0, 0));
    if (fish.group.children[0]) tgt.add(fish.group.children[0].position);
    tgt.applyQuaternion(fish.group.quaternion);
    const reserve = Math.max(1, 0.61 / area.y, 0.60 / (area.x * aspect));
    if (view === 'front') dist = r * (thin ? 1.46 : 1.65) * reserve;
    if (view === 'portrait') dist = Math.min(dist, r * 1.35 * reserve);
    if (view === 'gills') dist = Math.max(model.sp.body.D * model.L * 1.15, model.sp.HL * model.L * 0.8) / (tan * 0.75) * Math.max(1, 0.8 / aspect);
    if (view === 'tail') dist = Math.max(model.sp.fins.caudal.span * model.L * 0.7, (model.sp.fins.caudal.len ?? 0.2) * model.L) / (tan * 0.7) * Math.max(1, 0.8 / aspect);
  }
  if (fc && !headStudy) {
    tgt.copy(fc.at).applyQuaternion(fish.group.quaternion);
    dist = fc.size / (tan * 1.05) * Math.max(1, 0.61 / area.y, 0.60 / (area.x * aspect));
  }
  if (headStudy || jawStudy) {
    let depthMid = -Infinity;
    scan((_x, _y, z) => { depthMid = Math.max(depthMid, z); });
    const adjust = depthMid - r * 0.33;
    tgt.addScaledVector(dir, adjust);
    dist -= adjust;
  }
  if (qs.has('fy') && Number.isFinite(Number(qs.get('fy')))) tgt.y = Number(qs.get('fy'));
  const zoom = clamp(Number(qs.get('zoom')) || 1, 0.2, 12);
  dist = Math.max(r * 0.13, dist / zoom);
  cam.position.copy(dir.multiplyScalar(dist)).add(tgt);
  ctl.target.copy(tgt);
  ctl.minDistance = r * 0.105;
  ctl.maxDistance = Math.max(dist * 2, r * 13);
  cam.near = Math.max(0.001, r * 0.009);
  cam.far = Math.max(35, dist * 18);
  cam.updateProjectionMatrix();
  ctl.update();
}
