// Local, single-process example. Start mock/server.mjs first.
// Scope this instance to one app and one representation. Replace the demo
// allowlist with checks against your app's authenticated sessions.
import {pathToFileURL} from 'node:url'

export function matchReader(allowed, request = fetch, now = Date.now) {
  let snapshot, pending, retryAt = 0
  const endpoint = 'http://127.0.0.1:8787/v1/calendars/demo-match/events'

  async function refresh() {
    const headers = snapshot ? {'If-None-Match': snapshot.tag} : {}
    const start = now()
    try {
      const res = await request(endpoint, {headers, signal:AbortSignal.timeout(5000), redirect:'error'})
      if (![200,304].includes(res.status)) {
        const delay = Number(res.headers.get('Retry-After'))
        if (Number.isSafeInteger(delay) && delay > 0) retryAt = now() + delay * 1000
        throw Error('Feed returned HTTP ' + res.status)
      }
      const tag = res.headers.get('ETag')
      const seconds = Number(res.headers.get('X-Refresh-After'))
      if (!tag || !Number.isSafeInteger(seconds) || seconds <= 0) throw Error('Invalid refresh headers')
      if (res.headers.get('X-Data-Stale') !== 'false') throw Error('A fresh match is unavailable')
      if (res.status === 304 && tag !== snapshot?.tag) throw Error('No matching snapshot')
      const body = res.status === 304 ? snapshot.body : await res.json()
      snapshot = {tag, body, until:start + seconds * 1000}
    } catch (err) {
      snapshot = undefined
      if (retryAt <= now()) retryAt = now() + 5000
      throw err
    }
  }

  return async function read(viewer) {
    if (await allowed(viewer) !== true) throw Error('Access denied')
    if (now() < retryAt) throw Error('Retry later')
    if (!snapshot || now() >= snapshot.until) {
      pending ??= refresh().finally(() => { pending = undefined })
      await pending
    }
    if (await allowed(viewer) !== true) throw Error('Access denied')
    if (!snapshot || now() >= snapshot.until) throw Error('Refresh required')
    return structuredClone(snapshot.body)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const viewers = new Set(['reader-a','reader-b','reader-c'])
  let calls = 0
  const read = matchReader(viewer => viewers.has(viewer), (...args) => {
    calls++
    return fetch(...args)
  })
  const results = await Promise.all([...viewers].map(read))
  console.log(results[0].events[0].title)
  console.log(results.length, 'viewers shared', calls, 'feed request')
}
