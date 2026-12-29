// Kotlin/JVM command-line example. Read the iCalendar version without dependencies.
import java.net.HttpURLConnection
import java.net.Proxy
import java.net.URL

fun main() {
    val endpoint = URL("http://127.0.0.1:8787/v1/calendars/demo-match.ics")
    val connection = endpoint.openConnection(Proxy.NO_PROXY) as HttpURLConnection
    try {
        connection.connectTimeout = 5000
        connection.readTimeout = 5000
        connection.instanceFollowRedirects = false
        check(connection.responseCode == 200) { "Unexpected HTTP response" }
        check(connection.contentType.startsWith("text/calendar"))
        val calendar = connection.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
        print(calendar)
        System.err.println("Check again in " + connection.getHeaderField("X-Refresh-After") + " seconds")
    } finally {
        connection.disconnect()
    }
}
