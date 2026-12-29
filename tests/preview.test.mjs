import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {once} from 'node:events'
import {createMock} from '../mock/server.mjs'
import {matchReader} from '../examples/javascript/shared.mjs'

async function setup(t) {
  const server = createMock().listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const root = 'http://127.0.0.1:' + server.address().port
  return (path, options) => fetch(root + path, options)
}

test('the documented representations agree and support conditional reads', async t => {
  const get = await setup(t)
  const spec = JSON.parse(readFileSync(new URL('../openapi.json', import.meta.url)))
  const paths = Object.keys(spec.paths)
  assert.equal(paths.length, 2)
  for (const path of paths) {
    const res = await get(path)
    assert.equal(res.status, 200)
    assert.equal(res.headers.get('X-Refresh-After'), '21600')
    const schema = spec.paths[path].get.responses['200'].content
    const type = res.headers.get('Content-Type').split(';')[0]
    assert.ok(schema[type])
    if (type === 'application/json') {
      assert.deepEqual(await res.json(), schema[type].example)
    } else {
      const body = await res.text()
      assert.ok(body.includes('SUMMARY:Harbor FC vs Summit FC\r\n'))
      assert.ok(body.includes('DTSTART:20300615T180000Z\r\n'))
      assert.ok(body.endsWith('END:VCALENDAR\r\n'))
    }
    const tag = res.headers.get('ETag')
    assert.ok(tag)
    const again = await get(path, {headers:{'If-None-Match':tag}})
    assert.equal(again.status, 304)
    assert.equal(await again.text(), '')
  }
  assert.equal((await get('/missing')).status, 404)
  assert.equal((await get(paths[0] + '?q=test')).status, 400)
  assert.equal((await get(paths[0], {method:'POST'})).status, 405)
})

test('concurrent viewers share a refresh and keep independent copies', async t => {
  const get = await setup(t)
  let now = 0, enabled = true
  const statuses = []
  const read = matchReader(() => enabled, async (url, options) => {
    const res = await get(new URL(url).pathname, options)
    statuses.push(res.status)
    return res
  }, () => now)
  const [a,b] = await Promise.all([read('one'),read('two')])
  a.events.length = 0
  assert.equal(b.events.length, 1)
  assert.deepEqual(statuses, [200])
  enabled = false
  await assert.rejects(read('one'), /Access denied/)
  enabled = true
  now = 21600 * 1000
  assert.deepEqual(await read('two'), b)
  assert.deepEqual(statuses, [200,304])
})

test('retry delay applies to the entire group', async () => {
  let requests = 0
  const read = matchReader(() => true, async () => {
    requests++
    return new Response(null, {status:429, headers:{'Retry-After':'60'}})
  }, () => 0)
  await assert.rejects(read('one'), /429/)
  await assert.rejects(read('two'), /Retry later/)
  assert.equal(requests, 1)
})
