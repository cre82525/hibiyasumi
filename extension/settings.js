// Shared by the isolated content scripts, the settings panel and the event worker.
(() => {
  'use strict';
  const sites = {
    "x": {
      "name": "X",
      "hosts": [
        "x.com",
        "www.x.com",
        "mobile.x.com",
        "twitter.com",
        "www.twitter.com",
        "mobile.twitter.com"
      ]
    },
    "yt": {
      "name": "YouTube",
      "hosts": [
        "www.youtube.com",
        "youtube.com",
        "m.youtube.com"
      ]
    },
    "ig": {
      "name": "Instagram",
      "hosts": [
        "instagram.com",
        "www.instagram.com"
      ]
    },
    "tt": {
      "name": "TikTok",
      "hosts": [
        "www.tiktok.com",
        "tiktok.com",
        "m.tiktok.com"
      ]
    },
    "th": {
      "name": "Threads",
      "hosts": [
        "threads.net",
        "www.threads.net",
        "www.threads.com",
        "threads.com"
      ]
    },
    "rd": {
      "name": "Reddit",
      "hosts": [
        "www.reddit.com",
        "reddit.com",
        "old.reddit.com",
        "new.reddit.com"
      ]
    }
  };
  const siteOf = host => Object.keys(sites).find(id => sites[id].hosts.includes(host));
  const limit = 24;
  function read(s = {}, site) {
    return {
      on: s.enabled !== false && s['site_' + site] !== false && Boolean(sites[site]),
      strength: [0, 1, 2].includes(s.strength) ? s.strength : 1,
      life: (Number.isFinite(s.seconds) ? Math.min(180, Math.max(15, s.seconds)) : 60) * 1000,
      since: Math.max(Number(s.clearedAt) || 0, Number(s['reset_' + site]) || 0)
    };
  }
  globalThis.HibiPrefs = Object.freeze({sites, siteOf, limit, read});
})();
