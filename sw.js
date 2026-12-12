const build = {"assets":[["assets/dojo-DgUGPSK5.webp","sha256-5NHvhpTP1aOdGWqVjPXoGl9c00mhlUlTCn3D6KOLQhE="],["assets/favicon-CpxmHg59.png","sha256-uH3bV1iN8R1Sao0dMA6y1UI9ar4tNdJ67E+JX+K46Bo="],["assets/game-a9d3c28a92eeee1388296814.bin","sha256-6zYjLC6FLwtMjmZZFDd33lxownkPeU96QFuFp4t0VTQ="],["assets/index-DW97gM6g.js","sha256-7Z7Ox/v105H5T0pq6GOp+4/kNIcmKejYCa+h/4AExMU="],["assets/index-Dl9i-bbw.css","sha256-6O+c4XdtKJPVuc9mDoKmCzcms6JObc0v4QaNulu+SK8="],["assets/lilita-one-latin-400-normal-87r-Z-Re.woff2","sha256-0lddT6NjJYCq/LzfaXiztX4US5DPW9nCyYGU8ouGlwQ="],["assets/lilita-one-latin-400-normal-DXkechA3.woff","sha256-Apt08kh+Da7lihYRAxc8De7IedC2N1zFNsA8uqtG0Rs="],["assets/logo-sIhnYC4i.webp","sha256-d4bYFefV0UrrtcxGRlzH4fvU7EfXsnJBf7GX85qjvHQ="],["assets/ninja-0-ZQkZ6nGN.webp","sha256-dh5eWBLvTBKgcMWA8D/rlyb0Rp1rhlzuKwLh6WweSxw="],["assets/nunito-latin-800-normal-D-J0wlBY.woff","sha256-DKAnhfC/iqq62prcm04rtJUuHGQf6gLRLzRgjKif6QQ="],["assets/nunito-latin-800-normal-Dz8SOQK_.woff2","sha256-I2PT7QNyg+u5YejEtJF+QKi8iFPPmWXPHqe02qHfYwo="],["icons/ninja-180.png","sha256-iX90ZLCyVtPRvBD2pBA3GcRmK9+SA/IXvxhbJrj5wAc="],["icons/ninja-192.png","sha256-AWjdQ8mEczk24wAHLKTyOeLxq7QSa3IjJtDD7W7cL0g="],["icons/ninja-512.png","sha256-53+Na5hr8Lg+vErtiU7hOazvwqW5Xmlxeg2y9ge553I="],["index.html","sha256-nt4SXOTgpWcvL5nGUzqFRYchWKRsDwuF5A0JIuA+P94="],["manifest.webmanifest","sha256-KlCAalgLH00p5V31ESuc7/GaxiBg+oXIDTcSs2zoB/A="]],"revision":"przc3lIiU3Hdck9r+DUCLH1ou+hbZXXJnA1bys1I0Nk="}
// scripts/precache.mjs supplies the content hashes for this build.
const scope = self.registration.scope
const prefix = 'math-ninja|' + scope + '|'
const name = prefix + build.revision
const urls = new Map(build.assets.map(([path, integrity]) => [new URL(path, scope).href, integrity]))
const entry = new URL('index.html', scope).href

async function prepare() {
  const cache = await caches.open(name)
  // A failed fetch or integrity mismatch rejects the entire batch. An existing
  // worker continues serving its own complete release until this one is ready.
  await cache.addAll([...urls].map(([url, integrity]) => new Request(url, { integrity, cache: 'reload' })))
}
self.addEventListener('install', (event) => event.waitUntil(prepare()))
// Normal waiting lifecycle keeps long-running games on a consistent version.
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((k) => k.startsWith(prefix) && k !== name).map((k) => caches.delete(k)))
      await self.clients.claim()
    })(),
  ),
)

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (request.mode === 'navigate') url.search = ''
  const key = url.href === scope ? entry : url.href
  if (!urls.has(key)) return
  event.respondWith(caches.open(name).then(async (cache) => (await cache.match(key)) ?? fetch(request)))
})

self.addEventListener('message', (event) => {
  if (event.data !== 'check-offline' || !event.ports[0]) return
  event.waitUntil(
    (async () => {
      let ready = false
      try {
        const cache = await caches.open(name)
        const cached = new Set((await cache.keys()).map((r) => r.url))
        if (![...urls.keys()].every((key) => cached.has(key))) await prepare()
        ready = true
      } catch {
        // Storage may be full or the connection may have dropped.
      }
      event.ports[0].postMessage(ready)
    })(),
  )
})
