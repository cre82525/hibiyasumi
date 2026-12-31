(() => {
  'use strict';

  // Build the whole fracture in a 240-unit disk. Time belongs to each
  // vertex so the advancing front never changes the random sequence.
  function draw(ctx, x, y, radius, seed, progress = 1) {
    if (!(radius > 0 && progress > 0)) return;
    const random = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let n = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      n ^= n + Math.imul(n ^ (n >>> 7), 61 | n);
      return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    };
    const between = (a, b) => a + (b - a) * random();
    const sign = () => random() < 0.5 ? -1 : 1;
    const point = (p, a, d, t) => ({
      x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, t
    });
    const lerp = (p, q, f) => ({
      x: p.x + f * (q.x - p.x), y: p.y + f * (q.y - p.y), t: p.t + f * (q.t - p.t)
    });
    const center = {x: 0, y: 0, t: 0};
    const scale = radius / 240;
    const hair = Math.min(2.9, 1 / Math.pow(scale, .72));
    const cracks = [], faces = [];
    const angle = between(0, Math.PI * 2);

    function fracture(origin, direction, length, width, speed) {
      const path = [origin], joints = [];
      let p = origin, a = direction, bend = between(-.08, .08);
      for (let d = 0; d < length;) {
        const span = Math.min(length - d, between(6, 18) * (1 + d / 100));
        const q = point(p, a, span, p.t + span / speed);
        // Tiny changes of plane along a longer, relatively straight edge.
        const cuts = Math.floor(between(.08, .28) * span);
        for (let k = 0; k < cuts; k++) {
          const v = lerp(p, q, (k + between(.2, .8)) / cuts);
          path.push(point(v, a + Math.PI / 2, between(-.65, .65), v.t));
        }
        path.push(q);
        d += span;
        bend = bend * .54 + between(-.09, .09);
        a += bend + between(-.19, .19) - (a - direction) * .18;
        if (random() < .18) a += sign() * between(.18, .42);
        joints.push({p: q, a, d});
        p = q;
      }
      cracks.push({path, width, normal: direction + sign() * Math.PI / 2, glint: between(.23, .84)});
      return joints;
    }

    // A dominant break and uneven secondary breaks. Leave some large
    // unbroken sectors between closely spaced splinters.
    const rays = [0, Math.PI + between(-.63, .63)];
    for (let i = 0, count = between(3, 6); i < 40 && rays.length < count + 2; i++) {
      const a = between(0, Math.PI * 2);
      if (rays.every(b => Math.cos(a - b) < .94)) rays.push(a);
    }
    const roots = rays.map((offset, i) => {
      const length = i === 0 ? 224 : i === 1 ? between(138, 220) : between(56, 196);
      const origin = point(center, angle + offset, between(.5, 4), 0);
      const width = i < 2 ? between(1.04, 1.32) : between(.74, 1.08);
      const speed = Math.max(length, between(180, 257));
      const joints = fracture(origin, angle + offset, length, width, speed);
      let next = between(6, 43);
      for (const {p, a, d} of joints) {
        if (d < next || d > .84 * length) continue;
        const branch = between(.18, .78) * (length - d);
        const side = sign() * between(.36, 1.08);
        const fork = fracture(p, a + side, branch, width * between(.44, .76), speed);
        if (fork.length > 4) {
          const j = fork[Math.floor(fork.length * between(.23, .61))];
          fracture(j.p, j.a + sign() * between(.45, .93), (branch - j.d) * .54, width * .42, speed);
        }
        next = d + between(26, 78);
      }
      return {offset, joints, origin};
    }).sort((a, b) => a.offset - b.offset);

    // Local chips close a few gaps, without concentric rings.
    roots.forEach((root, i) => {
      const other = roots[(i + 1) % roots.length];
      if (Math.cos(root.offset - other.offset) < .09 || random() < .25) return;
      const a = root.joints.slice(0, 1 + Math.floor(between(0, 3))).map(j => j.p);
      const b = other.joints.slice(0, 1 + Math.floor(between(0, 2))).map(j => j.p);
      const p = a[a.length - 1], q = b[b.length - 1];
      const t = Math.max(p.t, q.t);
      const mid = point(lerp(p, q, between(.2, .8)), angle + root.offset, between(-4, 5), t);
      faces.push([root.origin, ...a, mid, ...b.reverse(), other.origin]);
      cracks.push({path: [{...p, t}, mid, {...q, t}], width: between(.47, .79), normal: angle + root.offset, glint: .6});
    });
    // Acute flakes against a broken inner rim; keep its shape asymmetric.
    const rim = [];
    for (let i = 0; i < 13; i++) {
      const a = angle + (i + between(-.3, .3)) * Math.PI * 2 / 13;
      rim.push(point(center, a, between(2.4, 5.2) * (1 + .32 * Math.cos(a - angle)), 0));
    }
    rim.forEach((p, i) => {
      const q = rim[(i + 1) % rim.length];
      const tip = point(p, Math.atan2(p.y, p.x) + between(-.67, .67), between(2, 14), .046);
      faces.push([p, center, q], [p, q, tip]);
      cracks.push({path: [p, q, tip], width: between(.5, 1), normal: angle, glint: .51});
    });
    for (let i = 0; i < 31; i++) {
      const a = angle + between(0, Math.PI * 2);
      const p = point(center, a, between(.2, 15), 0);
      const q = point(p, a + between(-.6, .6), between(1, 7), .02);
      const r = point(p, a + sign() * between(.4, 1.8), between(.6, 3.8), .03);
      faces.push([p, q, r]);
    }
    // Needle-shaped flakes peeling away from one lip of the longer cracks.
    for (const {path, width, normal} of cracks.slice()) {
      if (path.length < 8 || width < .59) continue;
      for (let i = 0; i + 6 < path.length; i += Math.floor(between(7, 14))) {
        const span = Math.floor(between(4, 7));
        const p = path[i], q = path[i + span], mid = path[i + 2];
        const lip = point(mid, normal, sign() * between(1.5, 4), mid.t);
        const b = lerp(lip, q, .35);
        faces.push([...path.slice(i, i + span + 1), b, lip]);
        cracks.push({path: [p, lip, b, q], width: between(.33, .57), normal, glint: .52});
      }
    }

    ctx.save();
    try {
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.lineJoin = 'bevel';
      ctx.lineCap = 'butt';
      const alpha = ctx.globalAlpha;
      for (const f of faces) {
        const light = random() < .55;
        const opacity = f.length === 3 ? between(.22, .7) : between(.045, .12);
        const exposure = Math.min(1, (progress - Math.max(...f.map(v => v.t))) * 24);
        if (exposure <= 0) continue;
        ctx.globalAlpha = alpha * exposure * opacity;
        ctx.fillStyle = light ? '#f1fbff' : '#0e2433';
        ctx.beginPath();
        ctx.moveTo(f[0].x, f[0].y);
        for (let i = 1; i < f.length; i++) ctx.lineTo(f[i].x, f[i].y);
        ctx.fill();
      }
      for (const {path, width, normal, glint} of cracks) {
        const p = path[0], q = path[path.length - 1];
        if (progress <= p.t) continue;
        const v = point(center, normal, width * hair * .49);
        const shine = ctx.createLinearGradient(p.x, p.y, q.x, q.y);
        shine.addColorStop(0, 'white');
        shine.addColorStop(glint * .7, 'rgba(200,231,255,.39)');
        shine.addColorStop(glint, 'white');
        shine.addColorStop(1, 'rgba(227,251,255,.035)');
        const dark = ctx.createLinearGradient(p.x, p.y, q.x, q.y);
        dark.addColorStop(0, 'rgba(6,15,27,.83)');
        dark.addColorStop(.75, 'rgba(11,23,34,.62)');
        dark.addColorStop(1, 'rgba(8,18,33,.035)');
        function edge(offset, weight, style, opacity) {
          ctx.lineWidth = hair * width * weight;
          ctx.strokeStyle = style;
          ctx.globalAlpha = alpha * opacity;
          ctx.beginPath();
          ctx.moveTo(p.x + offset * v.x, p.y + offset * v.y);
          for (let i = 1; i < path.length; i++) {
            let b = path[i];
            const a = path[i - 1];
            if (progress < b.t) b = lerp(a, b, (progress - a.t) / (b.t - a.t));
            ctx.lineTo(b.x + offset * v.x, b.y + offset * v.y);
            if (progress < path[i].t) break;
          }
          ctx.stroke();
        }
        if (width > .8) edge(-1.5, 2.9, dark, .17);
        edge(-.68, 1, dark, 1);
        edge(1.25, 1.04, shine, 1);
      }
    } finally {
      ctx.restore();
    }
  }
  globalThis.HibiGlass = {draw};
})();
