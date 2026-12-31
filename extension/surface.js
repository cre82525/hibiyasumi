// The very same effect runs on SNS pages, in the popup and in the offline demo.
(() => {
  'use strict';
  const clamp = x => Math.max(0, Math.min(1, x));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const limit = HibiPrefs.limit;
  const cap = [21, 14, 8];
  const zoom = [.84, 1, 1.16];

  class Surface {
    constructor(container = null) {
      this.container = container;
      this.prefs = HibiPrefs.read({}, 'x');
      this.items = [];
      this.dim = () => {
        if (!this.host) return;
        for (const p of this.items) if (p.canvas) this.place(p);
        this.update();
      };
      this.watch = () => {
        if (document.hidden) {
          this.rest();
          // Keep only the impact descriptors while the tab is in the background.
          this.items.forEach(p => this.drop(p));
        } else this.update();
      };
      this.sync = () => {
        if (!this.host) return;
        const parent = this.container || document.fullscreenElement || document.documentElement;
        if (parent && this.host.parentNode !== parent) parent.append(this.host);
      };
    }
    mount() {
      if (this.host || !document.documentElement) return;
      const host = this.host = document.createElement('div');
      host.setAttribute('aria-hidden', 'true');
      host.setAttribute('data-hibiyasumi', '');
      const pos = this.container ? 'absolute' : 'fixed';
      host.style.cssText = 'all:initial!important;position:'+pos+'!important;inset:0!important;display:block!important;box-sizing:border-box!important;margin:0!important;padding:0!important;border:0!important;pointer-events:none!important;user-select:none!important;overflow:hidden!important;background:transparent!important;z-index:2147483647!important;';
      this.root = host.attachShadow({mode:'closed'});
      const frost = this.frost = document.createElement('div');
      frost.style.cssText = 'position:absolute;inset:0;pointer-events:none;transition:backdrop-filter 240ms ease-out;';
      const under = this.under = document.createElement('div');
      under.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:0;background:linear-gradient(132deg,rgba(191,219,239,.5),rgba(32,49,76,.42) 38%,rgba(14,28,55,.72) 70%,rgba(126,166,195,.53)),#243852cc;transition:opacity 240ms ease-out;';
      this.root.append(frost,under);
      this.sync();
      if (!this.container) document.addEventListener('fullscreenchange', this.sync);
      document.addEventListener('visibilitychange', this.watch);
      window.addEventListener('resize', this.dim);
    }
    rest() {
      clearTimeout(this.timer);
      this.timer = 0;
      this.items.forEach(p => { if (p.raf) cancelAnimationFrame(p.raf); p.raf = 0; });
    }
    drop(p) {
      if (p.raf) cancelAnimationFrame(p.raf);
      p.raf = 0;
      p.painted = false;
      if (p.canvas) {
        p.canvas.remove();
        p.canvas.width = p.canvas.height = 0;
        p.canvas = null;
      }
    }
    clear() {
      this.rest();
      this.items.forEach(p => this.drop(p));
      this.items.length = 0;
      this.host?.remove();
      this.root = this.under = this.frost = this.host = null;
      document.removeEventListener('fullscreenchange', this.sync);
      document.removeEventListener('visibilitychange', this.watch);
      window.removeEventListener('resize', this.dim);
    }
    configure(prefs) {
      // Lengthening the fade period must not resurrect a fully healed crack.
      const until = Date.now() - this.prefs.life;
      this.items = this.items.filter(p=>{
        if (p.t > until) return true;
        this.drop(p);
        return false;
      });
      const sizeChange = prefs.strength !== this.prefs.strength;
      this.prefs = prefs;
      if (!prefs.on) return this.clear();
      if (sizeChange) this.dim();
      else this.update();
    }
    place(p) {
      const W = this.container?.clientWidth || window.innerWidth;
      const H = this.container?.clientHeight || window.innerHeight;
      const base = this.container ? Math.min(295, Math.max(95, Math.sqrt(W*H)*.365))
                                  : Math.min(318, Math.max(162, Math.sqrt(W*H)*.235));
      const r = Math.round(base * zoom[this.prefs.strength] * (.89 + .34 * ((p.seed >>> 8) % 100) / 100));
      const px = Math.min(720, Math.ceil(2*r * Math.min(2, window.devicePixelRatio || 1)));
      const a = p.canvas;
      a.style.width = a.style.height = (2*r) + 'px';
      a.style.left = 'calc(' + p.x*100 + '% - ' + r + 'px)';
      a.style.top = 'calc(' + p.y*100 + '% - ' + r + 'px)';
      if (a.width !== px || a.height !== px || p.r !== r) {
        a.width = a.height = px;
        p.r = r;
        p.painted = false;
      }
    }
    paint(p) {
      if (!p.canvas || !p.canvas.isConnected || p.raf || p.painted) return;
      const ctx = p.canvas.getContext('2d');
      if (!ctx) return;
      const tick = () => {
        p.raf = 0;
        if (!p.canvas || document.hidden) return;
        const r = p.r, scale = p.canvas.width / (2*r);
        const u = reduced.matches ? 1 : clamp((Date.now()-p.t+14) / 155);
        ctx.setTransform(scale,0,0,scale,0,0);
        ctx.clearRect(0,0,2*r,2*r);
        HibiGlass.draw(ctx,r,r,r,p.seed,1-Math.pow(1-u,2.4));
        if (u < 1) p.raf = requestAnimationFrame(tick);
        else p.painted = true;
      };
      tick();
    }
    push(record) {
      if (!this.prefs.on || record.t <= this.prefs.since ||
          Date.now() - record.t >= this.prefs.life) return;
      const seed = record.seed >>> 0;
      const point = {
        x: clamp(record.x ?? (.08 + .84 * (seed & 65535) / 65535)),
        y: clamp(record.y ?? (.08 + .84 * (seed >>> 16) / 65535)),
        t: record.t, seed
      };
      this.items.push(point);
      if (this.items.length > limit) this.drop(this.items.shift());
    }
    hit(x, y, seed = Math.floor(Math.random()*4294967295), t = Date.now()) {
      const record = {x, y, seed, t};
      this.push(record);
      this.update();
      return {t,seed};
    }
    // A page reload restores timestamps and random seeds only, never pointer coordinates.
    restore(records) {
      const current = this.items.slice();
      this.clear();
      const used = new Set();
      for (const p of [...current, ...records].sort((a,b) => a.t - b.t)) {
        if (used.has(p.seed)) continue;
        used.add(p.seed);
        this.push(p);
      }
      this.update();
    }
    update() {
      clearTimeout(this.timer);
      const now = Date.now();
      const {strength, life, since} = this.prefs;
      this.items = this.items.filter(p => {
        if (p.t <= since || now - p.t >= life || p.t > now + 1000) {
          this.drop(p);
          return false;
        }
        return true;
      });
      if (!this.items.length) {
        if (this.host) this.clear();
        return;
      }
      if (!document.documentElement) {
        this.timer = setTimeout(() => this.update(), 70);
        return;
      }
      this.mount();
      this.sync();
      if (document.hidden) return;
      let load = 0;
      let next = Math.min(600,Math.max(120,life/100));
      for (const p of this.items) {
        const left = clamp(1-(now-p.t)/life);
        next = Math.min(next, Math.max(35, life*left));
        load += left;
        if (!p.canvas) {
          const el = p.canvas = document.createElement('canvas');
          el.style.cssText = 'display:block;position:absolute;pointer-events:none;transition:opacity 200ms linear';
          this.place(p);
          this.root.append(el);
        }
        this.paint(p);
        p.canvas.style.opacity = (Math.pow(left,.84) * (strength === 0 ? .85 : 1)).toFixed(3);
      }
      const pressure = clamp((load-.95)/(cap[strength]-.95));
      const blur = 10 * pressure ** 2.2;
      this.under.style.opacity = (pressure * .99).toFixed(3);
      this.frost.style.backdropFilter = blur > .28
        ? 'blur(' + blur.toFixed(2) + 'px) saturate('+(1-pressure*.86).toFixed(2)+')'
        : 'none';
      this.timer = setTimeout(() => this.update(), next);
    }
  }

  // A wheel tick is not a unit of distance. Normalise wheel lines/pages; merge
  // touchpad bursts and skip their corresponding native scroll events.
  function listen(target, emit) {
    const full = target === window;
    const rect = () => full ? {left:0,top:0,width:innerWidth,height:innerHeight}
                            : target.getBoundingClientRect();
    let wheelAt = -Infinity, scrollAt = -Infinity, hitAt = -Infinity;
    let lastClick = -Infinity, travel = 0, motive = -Infinity;
    const points = new WeakMap();
    const ac = new AbortController();
    const on = (type, fn) => target.addEventListener(type, e => {
      if (!e.isTrusted || document.hidden) return;
      fn(e, performance.now());
    }, {passive:true, capture:true, signal:ac.signal});

    on('click', (e, now) => {
      if (e.button !== 0 || now-lastClick < 60) return;
      const r = rect();
      let x=e.clientX, y=e.clientY;
      if (e.detail === 0 && x===0 && y===0) {
        const b = e.target?.getBoundingClientRect?.();
        if (!b) return;
        x=b.left+b.width/2; y=b.top+b.height/2;
      }
      lastClick = now;
      emit(clamp((x-r.left)/r.width),clamp((y-r.top)/r.height));
    });
    function move(d,now,first) {
      if (first) travel = 0;
      travel += d;
      const step = full ? Math.min(550,Math.max(300,innerHeight*.52)) : 235;
      if ((first && d>=4 || travel>=step || (now-hitAt>640 && travel>=26)) && now-hitAt>135) {
        travel = Math.min(step/2,Math.max(0,travel-step));
        hitAt = now;
        emit();
      }
    }
    on('wheel', (e,now) => {
      if (e.ctrlKey || e.metaKey) return;
      const d = Math.max(Math.abs(e.deltaX),Math.abs(e.deltaY)) *
        (e.deltaMode===1 ? 18 : e.deltaMode===2 ? rect().height : 1);
      if (d<=0) return;
      move(d,now,now-wheelAt>450);
      wheelAt = now;
    });
    on('touchmove', (_,now) => {motive=now;});
    on('pointermove', (e,now) => {if(e.buttons) motive=now;});
    on('keydown', (e,now) => {
      if (['ArrowUp','ArrowDown','Space','PageUp','PageDown','Home','End'].includes(e.code)) motive=now;
    });
    on('scroll', (e,now) => {
      const el = e.target===document ? document.scrollingElement : e.target;
      if (!el || typeof el.scrollTop !== 'number') return;
      const top=el.scrollTop, prev=points.get(el);
      points.set(el,top);
      if (now-wheelAt<360 || now-motive>1300) return;
      const d = prev===undefined ? 45 : Math.abs(prev-top);
      if (d>0) {
        move(d,now,now-scrollAt>480);
        scrollAt = now;
      }
    });
    return () => ac.abort();
  }
  globalThis.HibiSurface = { Surface, listen };
})();
