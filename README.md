# Alltinerary Developer

**Alltinerary** is a calendar data service owned by **Aardlam Studios**.

Read a calendar as JSON, download an iCalendar file, or share one feed across viewers in your app.

**Local developer preview.** Try a fictional football match without an account or API key. Hosted access and key registration are not available yet.

## First request

With Node.js 20 or later, start the demo from this repository's root.

```sh
node mock/server.mjs
```

In another terminal, read the match.

```sh
node examples/javascript/read.mjs
```

```text
2030-06-15T18:00:00Z Harbor FC vs Summit FC
Check again in 21600 seconds
```

Run `node examples/javascript/shared.mjs` to see three viewers use one feed request. Stop the demo with Ctrl+C.

## Choose an integration

| Goal | Guide | Working example |
| --- | --- | --- |
| Display upcoming events | [Get started](docs/getting-started.md) | [JavaScript](examples/javascript/read.mjs) · [Python](examples/python/read.py) · [Swift](examples/swift/main.swift) |
| Download a calendar | [API reference](docs/api.md) | [Kotlin](examples/kotlin/Main.kt) · [iCalendar file](examples/data/demo-match.ics) |
| Share a feed across viewers | [Server integration](docs/shared-delivery.md) | [JavaScript](examples/javascript/shared.mjs) |
| Inspect the schema | [OpenAPI](openapi.json) | [JSON response](examples/data/demo-match.json) |

## Development

Run `node --test tests/preview.test.mjs` for a local check. The tests start their own temporary demo and need no installation.

[Changelog](CHANGELOG.md) · [AI integration guide](AGENTS.md) · [Plain-text reference](llms-full.txt) · [Report an issue](https://github.com/am2074/alltinerary-developer/issues/new/choose)

Use fictional data in public reports. Keep tokens, account identifiers and private calendar URLs out of issues and screenshots. See [reporting guidelines](CONTRIBUTING.md).
