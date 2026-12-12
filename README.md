# library-rewards

ITT440 Group Project — a small library system where students earn points while they are inside.
MySQL stores the state; a Python server and client talk over UDP, a C server and client talk over
TCP, and a read-only dashboard shows the state live.

Full documentation: **https://mccnstxr.github.io/library-rewards/**

## Quick start

Works on an Ubuntu Server VM and on Windows with WSL 2 (Ubuntu) — the commands are identical.

```bash
./lr reset         # first time only: seeded data changed
./lr up            # build and start db, server-py, server-c, dashboard
```

| URL | What |
| --- | --- |
| http://localhost:8080 | Monitoring dashboard (who is inside, points, time in/out) |

## Students

| Student | Client | Server | Port |
| ------- | ------ | ------ | ---- |
| adam    | client-c  | C · TCP      | 5001 |
| syafi   | client-c  | C · TCP      | 5001 |
| adila   | client-py | Python · UDP | 5002 |
| faiq    | client-py | Python · UDP | 5002 |

```bash
./lr adam      # start the C client as adam
./lr adila     # start the Python client as adila
./lr           # list every command
```

`./lr` also supports `up`, `ps`, `logs` and `reset`. The long form still works:
`docker compose run --rm -e STUDENT=adam client-c`.

If `./lr` says *Permission denied*, run `chmod +x lr` once.

## Installation

Pick one path:

- **Ubuntu Server VM** (VMware / VirtualBox) — the setup the assignment expects.
- **Windows + WSL 2** — Ubuntu inside Windows, with Docker Desktop. Give Ubuntu the docker
  integration in *Settings → Resources → WSL Integration*.

Both are covered step by step in [docs/install.html](docs/install.html).

## How it works

- `ENTER <name>` sets `in_library = 1` and stamps `entered_at`.
- `EXIT <name>` sets `in_library = 0` and stamps `left_at`. Points are never deleted.
- Every 30 seconds each server adds `+10` to its own students where `in_library = 1`.
- Each server only accepts its own students (`MY_USERS`); the other one answers
  `ERROR|not my student`.
- `GET <name>` and `RANK` are open to everyone.

Because the state lives in MySQL, the dashboard and both servers always agree, and points survive a
restart.

## Reset

```bash
./lr reset    # docker compose down -v && up --build -d
```

This wipes the database volume and restores the seeded starting values (syafi 20, faiq 10, adam 0,
adila 0).

## Layout

```
docs/          the documentation site (GitHub Pages)
dashboard/     read-only monitoring web page
server-py/     UDP server
server-c/      TCP server
client-py/     UDP menu client
client-c/      TCP menu client
db/init.sql    schema + seed rows
lr             short-command helper (Linux / WSL)
lr.ps1         same helper for PowerShell
```
