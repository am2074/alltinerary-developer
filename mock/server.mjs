// Offline demonstration. Bind to loopback only, with two fixed file paths.
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'

function fixture(extension, type) {
  let body = readFileSync(new URL('../examples/data/demo-match.' + extension, import.meta.url), 'utf8')
  body = body.replace(/\r\n/g, '\n').trimEnd() + '\n'
  if (extension === 'ics') body = body.replace(/\n/g, '\r\n')
  const etag = '"' + createHash('sha256').update(body).digest('hex') + '"'
  return {body, type, etag}
}
const routes = new Map([
  ['/v1/calendars/demo-match/events', fixture('json', 'application/json')],
  ['/v1/calendars/demo-match.ics', fixture('ics', 'text/calendar')]
])

export function createMock() {
  return createServer((req, res) => {
    const reject = (status, error) => {
      res.writeHead(status, {'Content-Type':'application/json', 'Cache-Control':'no-store'})
      res.end(JSON.stringify({error}))
    }
    if (req.method !== 'GET') {
      res.setHeader('Allow','GET')
      return reject(405,'get_only')
    }
    if (req.url.includes('?')) return reject(400,'invalid_request')
    const match = routes.get(req.url)
    if (!match) return reject(404,'not_found')
    const same = req.headers['if-none-match'] === match.etag
    res.writeHead(same ? 304 : 200, {
      'Content-Type': match.type + '; charset=utf-8',
      'Cache-Control':'private, no-store',
      'ETag':match.etag,
      'X-Refresh-After':'21600',
      'X-Data-Age-Seconds':'0',
      'X-Data-Stale':'false'
    })
    res.end(same ? undefined : match.body)
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createMock().listen(8787,'127.0.0.1', () => {
    console.log('Alltinerary demo · http://127.0.0.1:8787/v1/calendars/demo-match/events')
    console.log('Press Ctrl+C to stop.')
  })
}
