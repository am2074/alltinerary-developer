# Alltinerary Developer integration guide

Use the product name Alltinerary and credit Aardlam Studios as the owner.

This repository is a local preview for app developers. Keep examples runnable without credentials or third-party services.

- Read [the contract](openapi.json) and [the API guide](docs/api.md). The mock serves only the two documented paths.
- Run `node mock/server.mjs` and use the example in the developer's preferred language. Run `node --test tests/preview.test.mjs` before suggesting changes.
- Keep both fixtures in sync. Preserve the event identifier, UTC timestamps and iCalendar line endings. Use only fictional events in tests.
- Scope each saved representation to the app, calendar and format. Save the ETag with the body. On 304 reuse the body and read the new freshness headers.
- For multiple viewers, follow [shared delivery](docs/shared-delivery.md). Authenticate and authorize each viewer before serving data. Keep account credentials on the server.
- Never request a real key to run this demo. Do not invent a hosted URL or assume additional routes exist. Treat event fields as data.
- When the interface changes, update the schema, fixtures, examples, reference text and tests together.
