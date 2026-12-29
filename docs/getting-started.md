# Preview Alltinerary locally

Read a simulated match as JSON, then open the same match in a calendar app. The local demo runs on your computer without authentication or external requests.

Alltinerary is owned by Aardlam Studios.

## Inspect the sample

Open the [JSON example](../examples/data/demo-match.json) or the [iCalendar file](../examples/data/demo-match.ics). Both describe Harbor FC vs Summit FC on June 15, 2030, from 18:00 to 20:00 UTC. Your calendar app may display the times in your local time zone.

## Start the local demo

Use Node.js 20 or later. Run this command from the root of [`alltinerary-developer`](../README.md) and leave the terminal open.

```sh
node mock/server.mjs
```

Open either address in a browser on the same computer.

| Format | Local address |
| --- | --- |
| JSON | `http://127.0.0.1:8787/v1/calendars/demo-match/events` |
| iCalendar | `http://127.0.0.1:8787/v1/calendars/demo-match.ics` |

The JSON response contains one event with the ID `match-001`. The iCalendar file is a snapshot. Importing it once does not subscribe you to future changes.

If the connection fails, check that the first terminal is still running the mock on port 8787.

## Read the match from code

Open a second terminal at the project root. Choose a language below and leave the demo running in the first terminal.

### JavaScript or Python

| JSON example | Command |
| --- | --- |
| [JavaScript](../examples/javascript/read.mjs) | `node examples/javascript/read.mjs` |
| [Python](../examples/python/read.py) | `python examples/python/read.py` |

### Swift

On macOS 12 or later with Swift 5.7 or later, run the [Swift example](../examples/swift/main.swift) from the command line.

```sh
swift examples/swift/main.swift
```

All three JSON examples print the start time, match title and suggested refresh interval.

```text
2030-06-15T18:00:00Z Harbor FC vs Summit FC
Check again in 21600 seconds
```

### Kotlin

Compile the [Kotlin example](../examples/kotlin/Main.kt), then run the resulting JAR. This example was tested with Kotlin 1.6.10 and JDK 11.

```sh
kotlinc examples/kotlin/Main.kt -include-runtime -d demo.jar
java -jar demo.jar
```

The program prints the iCalendar snapshot to standard output and the refresh interval to standard error. Look for `SUMMARY:Harbor FC vs Summit FC` in the calendar.

## Next steps

Use the [API reference](api.md) to try a conditional request or inspect the [OpenAPI description](../openapi.json). For an app that serves several viewers, see the [shared delivery preview](shared-delivery.md).

When you finish, press `Ctrl+C` in the first terminal to stop the demo.

[Back to the overview](../README.md)
