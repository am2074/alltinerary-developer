// Swift 5.7+ command-line script for macOS. Run the local demo first.
import Foundation

struct Feed: Decodable {
    struct Event: Decodable {
        let title: String
        let starts_at: String
    }
    let events: [Event]
}

let url = URL(string: "http://127.0.0.1:8787/v1/calendars/demo-match/events")!
let request = URLRequest(url: url, timeoutInterval: 5)
let (data, response) = try await URLSession.shared.data(for: request)
guard let http = response as? HTTPURLResponse, http.statusCode == 200 else {
    throw URLError(.badServerResponse)
}
let feed = try JSONDecoder().decode(Feed.self, from: data)
for event in feed.events {
    print(event.starts_at, event.title)
}
if let seconds = http.value(forHTTPHeaderField: "X-Refresh-After") {
    print("Check again in", seconds, "seconds")
}
