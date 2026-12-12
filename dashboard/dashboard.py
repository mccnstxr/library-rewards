import calendar
import json
import os
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import mysql.connector

DB = dict(host=os.getenv("DB_HOST", "db"),
          user=os.getenv("MYSQL_USER"),
          password=os.getenv("MYSQL_PASSWORD"),
          database=os.getenv("MYSQL_DATABASE"))
PORT = int(os.getenv("PORT", "8080"))

OWNERS = {
    "py": [u.strip() for u in os.getenv("OWNER_PY", "adila,faiq").split(",") if u.strip()],
    "c": [u.strip() for u in os.getenv("OWNER_C", "adam,syafi").split(",") if u.strip()],
}
MEDALS = ["Gold", "Silver", "Bronze"]

QUERY = ("SELECT user, points, in_library, entered_at, left_at, datetime_stamp "
         "FROM user_scores ORDER BY points DESC, user ASC")


def connect():
    return mysql.connector.connect(**DB)


def epoch(value):
    if value is None:
        return None
    return calendar.timegm(value.timetuple())


def owner_of(user):
    for server, users in OWNERS.items():
        if user in users:
            return server
    return "-"


def read_state():
    conn = connect()
    try:
        cur = conn.cursor()
        cur.execute(QUERY)
        rows = cur.fetchall()
        cur.close()
    finally:
        conn.close()

    now = int(time.time())
    students = []
    for i, (user, points, inside, entered_at, left_at, stamp) in enumerate(rows):
        entered, left = epoch(entered_at), epoch(left_at)
        if inside and entered is not None:
            seconds_inside = max(now - entered, 0)
        elif entered is not None and left is not None:
            seconds_inside = max(left - entered, 0)
        else:
            seconds_inside = None
        students.append({
            "user": user,
            "points": int(points),
            "inside": bool(inside),
            "medal": MEDALS[i] if i < len(MEDALS) else None,
            "server": owner_of(user),
            "entered_at": entered,
            "left_at": left,
            "last_change": epoch(stamp),
            "seconds_inside": seconds_inside,
        })

    return {
        "now": now,
        "students": students,
        "summary": {
            "inside": sum(1 for s in students if s["inside"]),
            "total": len(students),
            "points": sum(s["points"] for s in students),
        },
    }


PAGE = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Library Monitor</title>
<style>
  :root {
    --bg: #0b1020;
    --panel: #121a30;
    --line: #22304f;
    --text: #dfe7f5;
    --dim: #7d8bab;
    --green: #4ecb8d;
    --yellow: #e8b054;
    --cyan: #5b9dff;
    --magenta: #c678dd;
    --red: #ff7b72;
    --silver: #c8d2e0;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    min-height: 100vh;
    background: radial-gradient(1200px 600px at 20% -10%, #16223d 0%, var(--bg) 60%);
    color: var(--text);
    font-family: ui-monospace, SFMono-Regular, "Cascadia Mono", Menlo, Consolas, monospace;
    font-size: 15px;
    padding: 28px 22px 40px;
  }
  header {
    display: flex;
    align-items: baseline;
    gap: 14px;
    flex-wrap: wrap;
    margin-bottom: 22px;
  }
  h1 {
    font-size: 19px;
    letter-spacing: 3px;
    margin: 0;
    color: var(--magenta);
    text-transform: uppercase;
  }
  .sub { color: var(--dim); font-size: 13px; }
  .spacer { flex: 1; }
  .clock { color: var(--cyan); font-size: 13px; }

  .cards { display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 22px; }
  .card {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: 10px;
    padding: 14px 18px;
    min-width: 150px;
  }
  .card .label { color: var(--dim); font-size: 11px; letter-spacing: 1.4px; text-transform: uppercase; }
  .card .value { font-size: 25px; margin-top: 6px; font-weight: 700; }
  .card .value.green { color: var(--green); }
  .card .value.yellow { color: var(--yellow); }

  table {
    width: 100%;
    border-collapse: collapse;
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: 10px;
    overflow: hidden;
  }
  thead th {
    text-align: left;
    font-size: 11px;
    letter-spacing: 1.4px;
    text-transform: uppercase;
    color: var(--dim);
    padding: 12px 14px;
    border-bottom: 1px solid var(--line);
    white-space: nowrap;
  }
  tbody td { padding: 13px 14px; border-bottom: 1px solid #1a2440; white-space: nowrap; }
  tbody tr:last-child td { border-bottom: none; }
  tbody tr.inside-row { background: rgba(78, 203, 141, 0.07); }
  .rank { color: var(--dim); }
  .name { color: var(--cyan); font-weight: 700; }
  .pts { color: var(--yellow); font-weight: 700; }
  .state-in { color: var(--green); font-weight: 700; }
  .state-out { color: var(--dim); }
  .gold { color: var(--yellow); }
  .silver { color: var(--silver); }
  .bronze { color: #cd7f32; }
  .none { color: var(--dim); }
  .srv-py { color: var(--cyan); }
  .srv-c { color: var(--magenta); }
  .srv-none { color: var(--dim); }
  .mono-dim { color: var(--dim); }

  footer {
    margin-top: 16px;
    color: var(--dim);
    font-size: 12px;
    display: flex;
    gap: 18px;
    flex-wrap: wrap;
  }
  .dot {
    display: inline-block;
    width: 7px; height: 7px;
    border-radius: 50%;
    background: var(--green);
    margin-right: 6px;
    animation: pulse 2s ease-in-out infinite;
  }
  .dot.err { background: var(--red); animation: none; }
  @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: .25; } }
  .errline { color: var(--red); margin-bottom: 14px; }
</style>
</head>
<body>
<header>
  <h1>Library Monitor</h1>
  <span class="sub">server-side view &middot; read-only</span>
  <span class="spacer"></span>
  <span class="clock" id="clock">--:--:--</span>
</header>

<div class="cards">
  <div class="card"><div class="label">Inside now</div><div class="value green" id="inside">0</div></div>
  <div class="card"><div class="label">Students</div><div class="value" id="total">0</div></div>
  <div class="card"><div class="label">Total points</div><div class="value yellow" id="points">0</div></div>
</div>

<div class="errline" id="err" style="display:none"></div>

<table>
  <thead>
    <tr>
      <th>#</th><th>Student</th><th>Server</th><th>Status</th><th>Points</th>
      <th>Medal</th><th>Time in</th><th>Time out</th><th>Time inside</th><th>Last change</th>
    </tr>
  </thead>
  <tbody id="rows">
    <tr><td colspan="10" class="mono-dim">Connecting to the database&hellip;</td></tr>
  </tbody>
</table>

<footer>
  <span><span class="dot" id="dot"></span><span id="status">live</span></span>
  <span id="updated">waiting for data</span>
  <span>times shown in Malaysia time (UTC+8)</span>
</footer>

<script>
var OFFSET = 8 * 3600;

function pad(n) { return String(n).padStart(2, "0"); }

function clockFrom(epoch) {
  if (epoch === null || epoch === undefined) return "--:--:--";
  var d = new Date((epoch + OFFSET) * 1000);
  return pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()) + ":" + pad(d.getUTCSeconds());
}

function fullFrom(epoch) {
  if (epoch === null || epoch === undefined) return "&mdash;";
  var d = new Date((epoch + OFFSET) * 1000);
  return pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()) + ":" + pad(d.getUTCSeconds());
}

function duration(seconds) {
  if (seconds === null || seconds === undefined) return "&mdash;";
  var h = Math.floor(seconds / 3600);
  var m = Math.floor((seconds % 3600) / 60);
  var s = seconds % 60;
  if (h > 0) return h + "h " + pad(m) + "m " + pad(s) + "s";
  if (m > 0) return m + "m " + pad(s) + "s";
  return s + "s";
}

function medalClass(medal) {
  if (medal === "Gold") return "gold";
  if (medal === "Silver") return "silver";
  if (medal === "Bronze") return "bronze";
  return "none";
}

function render(state) {
  var rows = document.getElementById("rows");
  var html = "";
  state.students.forEach(function (s, i) {
    var inside = s.inside;
    html += '<tr class="' + (inside ? "inside-row" : "") + '">' +
      '<td class="rank">' + (i + 1) + '</td>' +
      '<td class="name">' + s.user + '</td>' +
      '<td class="srv-' + (s.server === "-" ? "none" : s.server) + '">' + s.server.toUpperCase() + '</td>' +
      '<td class="' + (inside ? "state-in" : "state-out") + '">' + (inside ? "INSIDE" : "outside") + '</td>' +
      '<td class="pts">' + s.points + '</td>' +
      '<td class="' + medalClass(s.medal) + '">' + (s.medal || "&mdash;") + '</td>' +
      '<td>' + (inside ? fullFrom(s.entered_at) : '<span class="mono-dim">' + fullFrom(s.entered_at) + '</span>') + '</td>' +
      '<td>' + fullFrom(s.left_at) + '</td>' +
      '<td>' + duration(s.seconds_inside) + '</td>' +
      '<td class="mono-dim">' + fullFrom(s.last_change) + '</td>' +
      '</tr>';
  });
  if (!html) {
    html = '<tr><td colspan="10" class="mono-dim">No students in the table yet.</td></tr>';
  }
  rows.innerHTML = html;

  document.getElementById("inside").textContent = state.summary.inside;
  document.getElementById("total").textContent = state.summary.total;
  document.getElementById("points").textContent = state.summary.points;
}

function tick() {
  document.getElementById("clock").textContent = clockFrom(Math.floor(Date.now() / 1000));
}

function poll() {
  fetch("api/state", { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (state) {
      render(state);
      document.getElementById("err").style.display = "none";
      document.getElementById("dot").className = "dot";
      document.getElementById("status").textContent = "live";
      document.getElementById("updated").textContent =
        "updated " + clockFrom(state.now) + " (UTC+8)";
    })
    .catch(function (e) {
      document.getElementById("err").style.display = "block";
      document.getElementById("err").textContent = "Cannot read the database: " + e.message;
      document.getElementById("dot").className = "dot err";
      document.getElementById("status").textContent = "disconnected";
    });
}

tick();
poll();
setInterval(tick, 1000);
setInterval(poll, 2000);
</script>
</body>
</html>
"""


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def _send(self, code, body, content_type):
        data = body.encode()
        self.send_response(code)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/":
            self._send(200, PAGE, "text/html; charset=utf-8")
            return
        if path == "/api/state":
            try:
                state = read_state()
            except Exception as exc:
                payload = json.dumps({"error": str(exc)})
                self._send(503, payload, "application/json")
                return
            self._send(200, json.dumps(state), "application/json")
            return
        if path == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return
        self._send(404, "not found", "text/plain; charset=utf-8")


def wait_for_db():
    for _ in range(40):
        try:
            connect().close()
            return
        except mysql.connector.Error as exc:
            print("DB not ready, retrying...", exc, flush=True)
            time.sleep(3)
    print("Giving up on the database, starting anyway", flush=True)


def main():
    wait_for_db()
    server = ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    print(f"Dashboard listening on {PORT}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.shutdown()


if __name__ == "__main__":
    main()
