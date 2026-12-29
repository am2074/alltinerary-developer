# Alltinerary API preview

The [local demo](getting-started.md) serves one simulated calendar at `http://127.0.0.1:8787`. Both requests use GET and require no authentication. The [shared delivery preview](shared-delivery.md) describes a separate server-only integration.

## Read a calendar

| Request | Content type | Response |
| --- | --- | --- |
| `GET /v1/calendars/demo-match/events` | `application/json` | [JSON calendar](../examples/data/demo-match.json) with an array of events |
| `GET /v1/calendars/demo-match.ics` | `text/calendar` | [iCalendar snapshot](../examples/data/demo-match.ics) of the same match |

Use the paths exactly as shown, without query parameters.

## JSON response

```json
{
  "id": "demo-match",
  "events": [
    {
      "id": "match-001",
      "title": "Harbor FC vs Summit FC",
      "starts_at": "2030-06-15T18:00:00Z",
      "ends_at": "2030-06-15T20:00:00Z",
      "all_day": false,
      "state": "scheduled"
    }
  ]
}
```

The top-level `id` identifies the calendar. Use `events[].id` to match an event across reads. The title is for display. Both timestamps use UTC. With `all_day` set to `false`, display the match as a timed event.

## Check for changes

1. On a 200 response, save the body and its `ETag` together. Keep a separate pair for each app, calendar and format.
2. Wait for the number of seconds in `X-Refresh-After`. Repeat the same GET with `If-None-Match` set to the exact ETag, including its quotes.
3. On 304, keep the saved body and read the new freshness headers. The response has no new body. On 200, replace both the body and the ETag.

If you lose the saved body, omit `If-None-Match` on the next read so you receive a complete snapshot.

### Try a 304 locally

The mock uses fixed data and allows an immediate second request. With the mock running, enter the following lines in a Node.js session. The first response should be 200 and the second 304.

```js
const url = 'http://127.0.0.1:8787/v1/calendars/demo-match/events'
const first = await fetch(url)
const calendar = await first.json()
const tag = first.headers.get('ETag')
const next = await fetch(url, { headers: { 'If-None-Match': tag } })
console.log(first.status, next.status, calendar.events[0].title)
```

## Refresh and freshness

The demo returns a fixed refresh interval of 21,600 seconds (six hours), an age of zero and a stale flag of `false` on both 200 and 304 responses. It does not simulate retry delays.

| Header | How to use it |
| --- | --- |
| `X-Refresh-After` | Wait this many seconds before checking again. |
| `X-Data-Age-Seconds` | Show how old the underlying data is. |
| `X-Data-Stale` | When `true`, mark the data as stale even if the event content is unchanged. |
| `Retry-After` | When present on an error, wait the indicated number of seconds before retrying. |

## Local demo responses

| Status | What to do |
| --- | --- |
| 200 | Read the requested format. |
| 304 | Reuse the saved representation. |
| 400 `invalid_request` | Remove query parameters. |
| 404 `not_found` | Check the calendar ID and path. |
| 405 `get_only` | Use GET. |

[OpenAPI description](../openapi.json) · [Project overview](../README.md)
