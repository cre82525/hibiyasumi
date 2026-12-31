(() => {
  'use strict';
  const id = HibiPrefs.siteOf(location.hostname);
  if (!id || top !== window) return;
  const {Surface, listen} = HibiSurface;
  const pane = new Surface();
  let prefs, stop, saved = {}, rev = 0, away = false;

  function valid() {
    try { return Boolean(chrome.runtime?.id); } catch { return false; }
  }
  function detach() {
    stop?.();
    stop = null;
    pane.clear();
  }
  async function send(msg) {
    if (!valid()) { detach(); return; }
    try {
      return await chrome.runtime.sendMessage(msg);
    } catch {
      // Extension updates can invalidate the old isolated world.
      if (!valid()) detach();
    }
  }
  function hit(x,y) {
    if (!valid()) return detach();
    if (away || !prefs?.on) return;
    const record = pane.hit(x,y);
    void send({kind:'hit', record});
  }
  function apply() {
    const before = prefs;
    prefs = HibiPrefs.read(saved,id);
    if (!prefs.on || away) { detach(); return; }
    pane.configure(prefs);
    if (!stop) stop = listen(window,hit);
    if (!before?.on) {
      const since = prefs.since;
      send({kind:'load'}).then(rows => {
        if (Array.isArray(rows) && rows.length && prefs?.on && !away && prefs.since===since) pane.restore(rows);
      });
    }
  }
  async function refresh() {
    if (!valid()) return detach();
    const serial = ++rev;
    try {
      const s = await chrome.storage.local.get(null);
      if (serial === rev && !away) { saved=s; apply(); }
    } catch { detach(); }
  }
  chrome.storage.onChanged.addListener((changes,area) => {
    if (area !== 'local' || away) return;
    if (!prefs) { void refresh(); return; }
    for (const key of Object.keys(changes)) saved[key]=changes[key].newValue;
    apply();
  });
  window.addEventListener('pagehide', () => {
    away=true; ++rev; prefs=null; detach();
  });
  window.addEventListener('pageshow',e => {
    if (e.persisted || away) {away=false; void refresh();}
  });
  void refresh();
})();
