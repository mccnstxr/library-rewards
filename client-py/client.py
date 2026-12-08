import os
import socket
import sys

# the UI draws box characters, so make sure the terminal gets UTF-8
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

HOST = os.getenv("SERVER_HOST", "server-py")
PORT = int(os.getenv("SERVER_PORT", "5002"))
USER = os.getenv("STUDENT", "student_py")

INNER = 60                      # dashes between the corner characters
WIDTH = INNER - 2               # characters available inside a row
GAIN = 10                       # points earned per tick
TICK = 30                       # seconds between ticks


# ---------------------------------------------------------------- colours --
COLOUR = sys.stdout.isatty()


def _code(value):
    return value if COLOUR else ""


RS = _code("\033[0m")
BOLD = _code("\033[1m")
DIM = _code("\033[2m")
WHITE = _code("\033[97m")
GRAY = _code("\033[90m")
RED = _code("\033[91m")
GREEN = _code("\033[92m")
YELLOW = _code("\033[93m")
BLUE = _code("\033[94m")
MAGENTA = _code("\033[95m")
CYAN = _code("\033[96m")


def paint(colour, text):
    return f"{colour}{text}{RS}" if COLOUR else str(text)


def visible_width(text):
    """Length of text as it appears on screen (ANSI escapes stripped)."""
    width, i = 0, 0
    while i < len(text):
        if text[i] == "\033":
            while i < len(text) and text[i] != "m":
                i += 1
            i += 1
        else:
            width += 1
            i += 1
    return width


def medal_colour(medal):
    return {"Gold": YELLOW, "Silver": WHITE, "Bronze": RED}.get(medal, GRAY)


# ----------------------------------------------------------------- drawing --
def box_top():
    print(f"{BLUE}╭{'─' * INNER}╮{RS}")


def box_div():
    print(f"{BLUE}├{'─' * INNER}┤{RS}")


def box_bottom():
    print(f"{BLUE}╰{'─' * INNER}╯{RS}")


def rule():
    print(f"{BLUE}│{RS} {DIM}{'─' * WIDTH}{RS} {BLUE}│{RS}")


def row(left="", right=""):
    gap = max(WIDTH - visible_width(left) - visible_width(right), 0)
    print(f"{BLUE}│{RS} {left}{' ' * gap}{right} {BLUE}│{RS}")


def card_top(title, colour):
    fill = INNER - 2 - visible_width(title)
    print(f"{BLUE}╭─ {colour}{title}{RS} {'─' * max(fill, 0)}{BLUE}╮{RS}")


def card(title, colour, *lines):
    print()
    card_top(title, colour)
    row()
    for line in lines:
        row(line)
    row()
    box_bottom()


# ----------------------------------------------------------------- network --
def ask(msg, retries=3):
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)   # UDP
    sock.settimeout(3)
    try:
        for _ in range(retries):
            try:
                sock.sendto(msg.encode(), (HOST, PORT))
                data, _ = sock.recvfrom(4096)
                return data.decode()
            except OSError:                 # timeout, DNS failure or reset
                continue
        return "ERROR|no reply from server, the UDP packet may have been lost"
    finally:
        sock.close()


def split_error(reply):
    return reply[6:] if reply.startswith("ERROR|") else None


def ok_text(reply):
    return reply[3:] if reply.startswith("OK|") else reply


# ------------------------------------------------------------------- state --
class Student:
    def __init__(self):
        self.known = False
        self.points = 0
        self.medal = "-"
        self.stamp = "-"
        self.status = "OUT"

    @property
    def inside(self):
        return self.status == "IN"

    def refresh(self):
        parts = ask(f"GET {USER}").split("|")
        if len(parts) != 5:
            self.known = False
            return False
        _, points, stamp, medal, status = parts
        self.points = int(points) if points.isdigit() else 0
        self.stamp, self.medal, self.status = stamp, medal, status
        self.known = True
        return True


ME = Student()


# ----------------------------------------------------------------- screens --
def show_error(text):
    card("PROBLEM", BOLD + RED, paint(WHITE, text))


def menu_item(number, label, hint=None):
    row(f"{GREEN}[{number}]{RS}  {BOLD}{label}{RS}")
    if hint:
        row(f"     {DIM}{hint}{RS}")


def show_menu():
    print()
    box_top()
    row(f"{BOLD}{MAGENTA}LIBRARY STUDY REWARDS{RS}")

    if ME.known:
        where = paint(GREEN, "INSIDE") if ME.inside else paint(GRAY, "outside")
        right = (f"{paint(BOLD + YELLOW, f'{ME.points} pts')}   "
                 f"{paint(medal_colour(ME.medal), ME.medal)}   {where}")
    else:
        right = paint(GRAY, "no status yet")
    row(paint(CYAN, USER), right)

    box_div()
    menu_item(1, "Enter the library", f"start earning +{GAIN} points every {TICK} seconds")
    menu_item(2, "Exit the library", "stop earning, your points are kept")
    menu_item(3, "Check my points", "your score, medal and current status")
    menu_item(4, "Show the ranking", "all students, highest score first")
    menu_item(5, "Quit")
    box_bottom()


def show_points():
    if not ME.refresh():
        show_error("Could not read your points right now.")
        return

    if ME.inside:
        status = (f"  {DIM}status{RS}  {paint(GREEN, 'INSIDE the library')}  "
                  f"{DIM}(+{GAIN} pts every {TICK} s){RS}")
    else:
        status = (f"  {DIM}status{RS}  {paint(GRAY, 'outside the library')}  "
                  f"{DIM}(not earning points){RS}")

    print()
    card_top("MY POINTS", BOLD + YELLOW)
    row()
    if ME.medal in ("None", "-"):
        row(f"  {paint(BOLD + YELLOW, str(ME.points))}  {DIM}points{RS}",
            paint(GRAY, "no medal yet"))
    else:
        row(f"  {paint(BOLD + YELLOW, str(ME.points))}  {DIM}points{RS}",
            f"{paint(medal_colour(ME.medal), ME.medal)} medal")
    row(f"  {DIM}last change{RS}  {paint(WHITE, ME.stamp)}")
    row(status)
    row()
    box_bottom()


def show_ranking():
    reply = ask("RANK")
    error = split_error(reply)
    if error:
        show_error(error)
        return

    print()
    card_top("RANKING", BOLD + MAGENTA)
    row()
    row(f"{DIM}{'#':<4} {'STUDENT':<16} {'POINTS':>8}   {'MEDAL':<8} WHERE{RS}")
    rule()

    lines = [line for line in reply.splitlines() if line.strip()]
    shown = 0
    for line in lines:
        rank, _, rest = line.partition(". ")
        fields = rest.split(" - ")
        if len(fields) != 4:
            continue
        user, points, medal, where = fields
        points = points.replace(" pts", "")
        medal_colour_value = GRAY if medal == "-" else medal_colour(medal)
        where_colour = GREEN if where == "in library" else GRAY
        row(f"{GRAY}{rank:>2}.{RS}  "
            f"{paint(CYAN, f'{user:<16.16}')} "
            f"{paint(BOLD + YELLOW, f'{points:>8}')}   "
            f"{paint(medal_colour_value, f'{medal:<8.8}')} "
            f"{paint(where_colour, where)}")
        shown += 1
    if not shown:
        row(paint(GRAY, "The ranking is empty."))

    row()
    box_bottom()


def show_status(reply, note, note_colour):
    error = split_error(reply)
    if error:
        show_error(error)
        return
    card("LIBRARY STATUS", BOLD + GREEN, ok_text(reply), "", paint(note_colour, note))


# -------------------------------------------------------------------- main --
def main():
    while True:
        ME.refresh()
        show_menu()
        print(f"\n  {BOLD}Choose 1-5 ▸{RS} ", end="", flush=True)
        try:
            choice = input().strip()
        except EOFError:
            break

        if choice == "1":
            show_status(ask(f"ENTER {USER}"),
                        "You are now earning points while you study.", GREEN)
        elif choice == "2":
            show_status(ask(f"EXIT {USER}"),
                        "Your points are safe. Come back soon!", YELLOW)
        elif choice == "3":
            show_points()
        elif choice == "4":
            show_ranking()
        elif choice == "5":
            break
        else:
            print(f"\n  {RED}Please choose a number from 1 to 5.{RS}")

    print(f"\n  {DIM}Bye! Keep studying.{RS}\n")


if __name__ == "__main__":
    main()
