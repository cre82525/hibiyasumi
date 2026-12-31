'use strict';
importScripts('settings.js');

// Keep a short rolling list per tab and service. No URL, page text, key,
// pointer position or persistent activity log is necessary to restore a tab.
const { siteOf, limit, read } = HibiPrefs;
const prefix = 'pane:';
let queue = Promise.resolve();
function transact(fn) {
  const op = queue.then(fn);
  queue = op.catch(() => {});
  return op;
}

async function update(kind, key, id, record) {
  const prefs = read(await chrome.storage.local.get(null), id);
  const now = Date.now();
  const data = (await chrome.storage.session.get(key))[key] || [];
  const active = p => p.t > prefs.since && p.t > now - prefs.life && p.t <= now + 1000;
  const rows = prefs.on ? data.filter(active) : [];
  if (kind === 'hit' && prefs.on && record && Number.isSafeInteger(record.t)
      && Number.isSafeInteger(record.seed) && active(record)) {
    rows.push({t:record.t, seed: record.seed >>> 0});
    if (rows.length > limit) rows.splice(0, rows.length - limit);
  }
  if (rows.length && (kind === 'hit' || rows.length !== data.length)) {
    await chrome.storage.session.set({[key]: rows});
  } else if (!rows.length && data.length) {
    await chrome.storage.session.remove(key);
  }
  return kind === 'load' ? rows : true;
}
chrome.runtime.onMessage.addListener((msg, sender, respond) => {
  if (sender.id !== chrome.runtime.id || sender.frameId !== 0 || sender.tab?.id == null
      || !['load','hit'].includes(msg?.kind)) return;
  const id = siteOf(new URL(sender.url).hostname);
  if (!id) return;
  const key = prefix + sender.tab.id + ':' + id;
  transact(() => update(msg.kind, key, id, msg.record)).then(respond, () => respond(null));
  return true;
});
async function prune(match) {
  const all = await chrome.storage.session.get(null);
  const keys = Object.keys(all).filter(k => k.startsWith(prefix) && match(k, all[k]));
  if (keys.length) await chrome.storage.session.remove(keys);
}
chrome.tabs.onRemoved.addListener(tabId => {
  transact(() => prune(k => k.startsWith(prefix + tabId + ':')));
});
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  if (changes.clearedAt || changes.enabled?.newValue === false) {
    transact(() => prune(() => true));
  } else if (Object.keys(changes).some(k => k.startsWith('reset_') || k === 'seconds')) {
    transact(async () => {
      const config = await chrome.storage.local.get(null);
      const all = await chrome.storage.session.get(null);
      const now = Date.now();
      for (const [k, list] of Object.entries(all)) {
        if (!k.startsWith(prefix)) continue;
        const p = read(config, k.split(':')[2]);
        const oldLife = changes.seconds ? read({seconds:changes.seconds.oldValue}, k.split(':')[2]).life : p.life;
        const cutoff = now - Math.min(oldLife, p.life);
        const next = list.filter(r => p.on && r.t > p.since && r.t > cutoff);
        if (!next.length) await chrome.storage.session.remove(k);
        else if (next.length !== list.length) await chrome.storage.session.set({[k]:next});
      }
    });
  }
});
chrome.commands.onCommand.addListener(command => {
  if (command === 'clear-glass') chrome.storage.local.set({ clearedAt: Date.now() });
});
