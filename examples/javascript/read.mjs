// Run after starting the local demo in another terminal.
const endpoint = 'http://127.0.0.1:8787/v1/calendars/demo-match/events'
const response = await fetch(endpoint, {redirect:'error', signal:AbortSignal.timeout(5000)})
if (response.status !== 200) throw Error('Feed returned HTTP ' + response.status)
const feed = await response.json()
for (const event of feed.events) console.log(event.starts_at, event.title)
console.log('Check again in', response.headers.get('X-Refresh-After'), 'seconds')
