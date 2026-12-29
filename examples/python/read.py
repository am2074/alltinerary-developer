"""Run after starting the local demo in another terminal."""
import json
from urllib.request import ProxyHandler, build_opener


def main():
    url = "http://127.0.0.1:8787/v1/calendars/demo-match/events"
    client = build_opener(ProxyHandler({}))
    with client.open(url, timeout=5) as response:
        feed = json.load(response)
        for event in feed["events"]:
            print(event["starts_at"], event["title"])
        print("Check again in", response.headers["X-Refresh-After"], "seconds")


if __name__ == "__main__":
    main()
