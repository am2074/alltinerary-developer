# Alltinerary shared delivery preview

Shared delivery lets your server fetch one calendar for several viewers while checking each person's access separately. This preview has no hosted endpoint, signup or keys. You can try the sharing pattern locally without authentication.

## Try the shared example

Start the [local mock](getting-started.md#start-the-local-demo). In a second terminal at the project root, run the [JavaScript shared example](../examples/javascript/shared.mjs).

```sh
node examples/javascript/shared.mjs
```

Three simulated viewers request the same JSON calendar at the same time. The example prints the match title and the number of feed requests.

```text
Harbor FC vs Summit FC
3 viewers shared 1 feed request
```

The example uses a list of allowed viewers. It checks each viewer before reading and again before returning a separate copy of the result. Sharing lasts only while the example is running.

## Keep access checks on your server

1. Authenticate the viewer in your app and check their access to the calendar on every read, including when you already have a copy.
2. Reuse a fresh response only for viewers entitled to the same content. Keep JSON and iCalendar separate.
3. When a copy needs refreshing, send one request for that calendar and format. Concurrent viewers can wait for the same result.
4. Return the calendar content to each authorized viewer. Keep the server token and account headers out of client code, download links and logs.

## Server request headers

The server-only preview uses the two [calendar paths](api.md#read-a-calendar) with these headers. The placeholders below illustrate the request format. The local mock needs none of them.

```http
Authorization: Bearer <server token>
X-Calendar-Account: <account ID>
X-Calendar-Delivery: shared
```

Use the account associated with the server token. Omit the subscriber header. Your app handles viewer identity and access locally.

## Refresh a shared copy

Wait the number of seconds in `X-Refresh-After` before checking again. Send the saved ETag in `If-None-Match` for the same format. A 304 lets you keep the saved body. A 200 replaces it. Check `X-Data-Age-Seconds` and `X-Data-Stale` even when the content is unchanged.

The example discards the saved copy if a refresh fails or the response indicates stale data. It waits for `Retry-After` when supplied and otherwise uses a five-second delay. Keep retries shared so each viewer does not trigger another request.

[API reference](api.md) · [Project overview](../README.md)
