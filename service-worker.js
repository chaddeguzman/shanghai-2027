'use strict';

const base = new URL(self.registration.scope);
const legacyGitHub = base.hostname === 'chaddeguzman.github.io' && base.pathname === '/shanghai-2027/';
const prefix = 'shanghai-offline:' + base.pathname + ':';
const metadataCache = prefix + 'metadata';
const metadataURL = new URL('_offline-copy', base).href;
const previousFiles = [
  'index.html', 'styles.css', 'script.js', 'service-worker.js', 'favicon.png',
  'assets/images/shanghai-skyline.svg', 'assets/images/shanghai-skyline.jpg',
  'assets/images/shanghai-christmas-ornaments.jpg',
];
const files = [...previousFiles, 'assets/images/disneyland-route-map.png'];
let download;
let completedFiles = 0;
const progressPorts = new Set();

function sendDownloadProgress(port) {
  const percent = Math.min(99, Math.floor(completedFiles * 100 / files.length));
  port.postMessage({ type: 'progress', percent });
}

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
function canonicalUrl(url) {
  const target = new URL('https://doggosman-goes-shanghai.pages.dev/');
  const suffix = url.pathname.slice(base.pathname.length);
  target.pathname = suffix === 'index.html' ? '/' : '/' + suffix;
  target.search = url.search;
  target.hash = url.hash;
  return target.href;
}

self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim();
  if (legacyGitHub) {
    // Existing offline copies can still have the previous viewer open when the worker updates.
    const clients = await self.clients.matchAll({ type: 'window' });
    await Promise.allSettled(clients
      .filter(client => {
        const url = new URL(client.url);
        return url.origin === base.origin && url.pathname.startsWith(base.pathname);
      })
      .map(client => client.navigate(canonicalUrl(new URL(client.url)))));
  }
})()));

async function digest(bytes) {
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), value => value.toString(16).padStart(2, '0')).join('');
}

async function network(name) {
  // Pages hosts may redirect index.html to the canonical directory URL.
  for (let attempt = 0; attempt < 2; attempt++) {
    const url = new URL(name === 'index.html' ? base : new URL(name, base));
    // A fresh live URL avoids stalled or stale requests for previously loaded assets.
    // The HTTP editor serves its preview through exact-path routes.
    if (base.protocol === 'https:') url.searchParams.set('offline', `${Date.now()}-${attempt}`);
    const controller = new AbortController();
    let timer;
    const deadline = new Promise((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new Error('Download timed out'));
      }, 25000);
    });
    try {
      return await Promise.race([deadline, (async () => {
        const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
        if (!response.ok || response.redirected) throw new Error('Unavailable file');
        return {
          bytes: await response.arrayBuffer(),
          type: response.headers.get('content-type') || 'application/octet-stream',
        };
      })()]);
    } catch {
      if (attempt === 1) throw new Error('Could not download ' + name + '. Please retry.');
    } finally {
      clearTimeout(timer);
    }
  }
}

async function latestManifest() {
  const manifest = JSON.parse(new TextDecoder().decode((await network('offline-manifest.json')).bytes));
  if (!manifest || !/^[0-9a-f]{64}$/.test(manifest.version) ||
      Object.keys(manifest.files ?? {}).length !== files.length ||
      files.some(name => !/^[0-9a-f]{64}$/.test(manifest.files[name]))) {
    throw new Error('Invalid itinerary download manifest.');
  }
  if (await digest(new TextEncoder().encode(JSON.stringify(manifest.files))) !== manifest.version) {
    throw new Error('The download manifest is inconsistent.');
  }
  return manifest;
}

async function savedCopy() {
  const metadata = await caches.open(metadataCache);
  const response = await metadata.match(metadataURL);
  if (!response) return null;
  try {
    const record = await response.json();
    if (typeof record.cacheName !== 'string' || !record.cacheName.startsWith(prefix + 'pack-') ||
        !/^[0-9a-f]{64}$/.test(record.version) || !Number.isFinite(Date.parse(record.savedAt)) ||
        !await caches.has(record.cacheName)) return null;
    const cache = await caches.open(record.cacheName);
    // Earlier saved editions do not have the route map. Keep them available until refreshed.
    const savedFiles = record.files ?? previousFiles;
    if (!Array.isArray(savedFiles) ||
        ![previousFiles, files].some(edition => edition.length === savedFiles.length && edition.every(name => savedFiles.includes(name))) ||
        !(await Promise.all(savedFiles.map(name => cache.match(new URL(name, base))))).every(Boolean)) return null;
    return record;
  } catch {
    return null;
  }
}

async function status(online) {
  const saved = await savedCopy();
  if (online === false) return { saved, reachable: false, update: false };
  try {
    const manifest = await latestManifest();
    return { saved, reachable: true, update: Boolean(saved && saved.version !== manifest.version) };
  } catch {
    return { saved, reachable: false, update: false };
  }
}

async function save() {
  const previous = await savedCopy();
  const manifest = await latestManifest();
  const cacheName = prefix + 'pack-' + manifest.version + '-' + crypto.randomUUID();
  const cache = await caches.open(cacheName);
  try {
    // Download independently so a slow file does not hold up the others. Wait for
    // all writes before deleting a failed package or activating a complete one.
    const results = await Promise.allSettled(files.map(async name => {
      const { bytes, type } = await network(name);
      const verifiedBytes = /\.(?:png|jpg)$/.test(name) ? bytes
        : new TextEncoder().encode(new TextDecoder().decode(bytes).replace(/\r\n/g, '\n'));
      if (await digest(verifiedBytes) !== manifest.files[name]) throw new Error('The itinerary changed during download. Please retry.');
      await cache.put(new URL(name, base), new Response(bytes, { headers: { 'Content-Type': type } }));
      completedFiles++;
      progressPorts.forEach(sendDownloadProgress);
    }));
    const failure = results.find(result => result.status === 'rejected');
    if (failure) throw failure.reason;
    const record = { cacheName, version: manifest.version, savedAt: new Date().toISOString(), files };
    const metadata = await caches.open(metadataCache);
    await metadata.put(metadataURL, new Response(JSON.stringify(record)));
    // Preserve the last complete edition while retiring older packages.
    for (const name of await caches.keys().catch(() => [])) {
      if (name.startsWith(prefix + 'pack-') && name !== cacheName && name !== previous?.cacheName) {
        await caches.delete(name).catch(() => {});
      }
    }
    return { saved: record, reachable: true, update: false };
  } catch (error) {
    await caches.delete(cacheName).catch(() => {});
    throw error;
  }
}

self.addEventListener('message', event => {
  const port = event.ports[0];
  if (!port || !['status', 'save'].includes(event.data?.action)) return;
  const action = event.data.action;
  if (action === 'save') {
    if (!download) {
      completedFiles = 0;
      download = save().finally(() => { download = undefined; });
    }
    // Older saved pages expect exactly one reply, so progress is opt-in.
    if (event.data.progress === true) {
      progressPorts.add(port);
      sendDownloadProgress(port);
    }
  }
  event.waitUntil((action === 'save' ? download : status(event.data.online))
    .then(result => port.postMessage(result))
    .catch(async error => port.postMessage({ error: error.message, saved: await savedCopy().catch(() => null) }))
    .finally(() => progressPorts.delete(port)));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  if (legacyGitHub && event.request.mode === 'navigate') {
    event.respondWith(Promise.resolve(Response.redirect(canonicalUrl(url), 301)));
    return;
  }
  const name = url.pathname.slice(base.pathname.length) || 'index.html';
  if (!files.includes(name)) return;
  event.respondWith((async () => {
    const saved = await savedCopy().catch(() => null);
    if (saved) {
      const cache = await caches.open(saved.cacheName);
      const response = await cache.match(new URL(name, base));
      if (response) return response;
    }
    return fetch(event.request);
  })());
});
