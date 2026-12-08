#include <stdarg.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <netdb.h>
#include <sys/socket.h>

/* ---- layout ------------------------------------------------------------ */
#define INNER 60                 /* dashes between the corner characters */
#define WIDTH (INNER - 2)        /* characters available inside a row     */
#define GAIN  10                 /* points earned per tick                */
#define TICK  30                 /* seconds between ticks                 */

static const char *HOST, *USER;
static int PORT;

/* ---- colours ----------------------------------------------------------- */
static const char *RS = "", *BOLD = "", *DIM = "";
static const char *WHITE = "", *GRAY = "", *RED = "", *GREEN = "";
static const char *YELLOW = "", *BLUE = "", *CYAN = "", *MAGENTA = "";
static const char *BOLD_RED = "", *BOLD_GREEN = "", *BOLD_YELLOW = "", *BOLD_MAGENTA = "";

static void colours(void) {
    if (!isatty(STDOUT_FILENO)) return;
    RS           = "\033[0m";
    BOLD         = "\033[1m";
    DIM          = "\033[2m";
    WHITE        = "\033[97m";
    GRAY         = "\033[90m";
    RED          = "\033[91m";
    GREEN        = "\033[92m";
    YELLOW       = "\033[93m";
    BLUE         = "\033[94m";
    MAGENTA      = "\033[95m";
    CYAN         = "\033[96m";
    BOLD_RED     = "\033[1m\033[91m";
    BOLD_GREEN   = "\033[1m\033[92m";
    BOLD_YELLOW  = "\033[1m\033[93m";
    BOLD_MAGENTA = "\033[1m\033[95m";
}

static int vlen(const char *s) {
    int n = 0;
    for (; *s; s++) {
        if (*s == '\033') {
            while (*s && *s != 'm') s++;
            if (!*s) break;
        } else {
            if (((unsigned char)*s & 0xC0) != 0x80) n++;   /* count UTF-8 starts only */
        }
    }
    return n;
}

static const char *medal_colour(const char *m) {
    if (strcmp(m, "Gold") == 0)   return YELLOW;
    if (strcmp(m, "Silver") == 0) return WHITE;
    if (strcmp(m, "Bronze") == 0) return RED;
    return GRAY;
}

/* ---- drawing helpers --------------------------------------------------- */
static void dashes(int n) {
    while (n-- > 0) fputs("─", stdout);
}

static void box_top(void) {
    printf("%s╭", BLUE);
    dashes(INNER);
    printf("╮%s\n", RS);
}

static void box_div(void) {
    printf("%s├", BLUE);
    dashes(INNER);
    printf("┤%s\n", RS);
}

static void box_bottom(void) {
    printf("%s╰", BLUE);
    dashes(INNER);
    printf("╯%s\n", RS);
}

static void row_dashes(void) {
    printf("%s│%s %s", BLUE, RS, DIM);
    dashes(WIDTH);
    printf("%s %s│%s\n", RS, BLUE, RS);
}

static void row(const char *left, const char *right) {
    int gap = WIDTH - vlen(left) - vlen(right);
    printf("%s│%s %s", BLUE, RS, left);
    if (gap < 0) gap = 0;
    while (gap-- > 0) putchar(' ');
    printf("%s %s│%s\n", right, BLUE, RS);
}

/* a card is a box with a coloured title set into its top border */
static void card_top(const char *title, const char *colour) {
    printf("%s╭─ %s%s%s ", BLUE, colour, title, RS);
    dashes(INNER - 2 - vlen(title));
    printf("%s╮%s\n", BLUE, RS);
}

static char *fmt(const char *f, ...) {
    static char bufs[8][512];
    static int which;
    char *b = bufs[which++ & 7];
    va_list ap;
    va_start(ap, f);
    vsnprintf(b, 512, f, ap);
    va_end(ap);
    return b;
}

/* ---- network ----------------------------------------------------------- */
static void ask(const char *msg, char *reply, size_t n) {
    struct addrinfo hints = {0}, *res;
    hints.ai_family = AF_INET;
    hints.ai_socktype = SOCK_STREAM;                  /* TCP */
    char p[8];
    snprintf(p, sizeof p, "%d", PORT);
    if (getaddrinfo(HOST, p, &hints, &res) != 0) {
        snprintf(reply, n, "ERROR|cannot find server");
        return;
    }
    int s = socket(res->ai_family, res->ai_socktype, 0);
    if (connect(s, res->ai_addr, res->ai_addrlen) < 0) {
        snprintf(reply, n, "ERROR|cannot connect to server");
        close(s);
        freeaddrinfo(res);
        return;
    }
    send(s, msg, strlen(msg), 0);
    size_t total = 0;
    ssize_t r;
    while (total < n - 1 && (r = recv(s, reply + total, n - 1 - total, 0)) > 0)
        total += r;
    reply[total] = 0;
    close(s);
    freeaddrinfo(res);
}

static int is_error(const char *reply, const char **text) {
    if (strncmp(reply, "ERROR|", 6) != 0) return 0;
    *text = reply + 6;
    return 1;
}

static const char *ok_text(const char *reply) {
    return strncmp(reply, "OK|", 3) == 0 ? reply + 3 : reply;
}

/* ---- my current stats (cached so the header stays up to date) ---------- */
static int  known = 0;
static int  points = 0;
static char medal[16], stamp[64], status[8];

static void refresh(void) {
    char msg[128], reply[2048];
    char u[64], p[16], t[64], m[16], s[8];
    snprintf(msg, sizeof msg, "GET %s", USER);
    ask(msg, reply, sizeof reply);
    if (sscanf(reply, "%63[^|]|%15[^|]|%63[^|]|%15[^|]|%7s", u, p, t, m, s) != 5) {
        known = 0;
        return;
    }
    points = atoi(p);
    snprintf(medal,  sizeof medal,  "%s", m);
    snprintf(stamp,  sizeof stamp,  "%s", t);
    snprintf(status, sizeof status, "%s", s);
    known = 1;
}

static int inside(void) { return strcmp(status, "IN") == 0; }

/* ---- screens ----------------------------------------------------------- */
static void card_message(const char *title, const char *colour, const char *body,
                         const char *note, const char *note_colour) {
    printf("\n");
    card_top(title, colour);
    row("", "");
    row(body, "");
    if (note) {
        row("", "");
        row(fmt("%s%s%s", note_colour, note, RS), "");
    }
    row("", "");
    box_bottom();
}

static void card_error(const char *text) {
    card_message("PROBLEM", BOLD_RED, fmt("%s%s%s", WHITE, text, RS), NULL, NULL);
}

static void menu_item(const char *num, const char *label, const char *hint) {
    row(fmt("%s[%s]%s  %s%s%s", GREEN, num, RS, BOLD, label, RS), "");
    if (hint) row(fmt("     %s%s%s", DIM, hint, RS), "");
}

static void show_menu(void) {
    char who[64];
    snprintf(who, sizeof who, "%s%s%s", CYAN, USER, RS);

    printf("\n");
    box_top();
    row(fmt("%s%sLIBRARY STUDY REWARDS%s", BOLD, MAGENTA, RS), "");

    if (known) {
        const char *where = inside() ? fmt("%sINSIDE%s", GREEN, RS)
                                     : fmt("%soutside%s", GRAY, RS);
        row(who, fmt("%s%d pts%s   %s%s%s   %s",
                     BOLD_YELLOW, points, RS,
                     medal_colour(medal), medal, RS,
                     where));
    } else {
        row(who, fmt("%sno status yet%s", GRAY, RS));
    }

    box_div();
    menu_item("1", "Enter the library", "start earning +10 points every 30 seconds");
    menu_item("2", "Exit the library", "stop earning, your points are kept");
    menu_item("3", "Check my points", "your score, medal and current status");
    menu_item("4", "Show the ranking", "all students, highest score first");
    menu_item("5", "Quit", NULL);
    box_bottom();
}

static void show_points(void) {
    refresh();
    if (!known) {
        card_error("Could not read your points right now.");
        return;
    }

    printf("\n");
    card_top("MY POINTS", BOLD_YELLOW);
    row("", "");

    if (strcmp(medal, "None") == 0 || strcmp(medal, "-") == 0)
        row(fmt("  %s%d%s  %spoints%s", BOLD_YELLOW, points, RS, DIM, RS),
            fmt("%sno medal yet%s", GRAY, RS));
    else
        row(fmt("  %s%d%s  %spoints%s", BOLD_YELLOW, points, RS, DIM, RS),
            fmt("%s%s%s medal", medal_colour(medal), medal, RS));

    row(fmt("  %slast change%s  %s%s%s", DIM, RS, WHITE, stamp, RS), "");

    if (inside())
        row(fmt("  %sstatus%s  %sINSIDE the library%s  %s(+%d pts every %d s)%s",
                DIM, RS, GREEN, RS, DIM, GAIN, TICK, RS), "");
    else
        row(fmt("  %sstatus%s  %soutside the library%s  %s(not earning points)%s",
                DIM, RS, GRAY, RS, DIM, RS), "");

    row("", "");
    box_bottom();
}

static void show_ranking(void) {
    char reply[4096], copy[4096];
    const char *err;

    ask("RANK", reply, sizeof reply);
    if (is_error(reply, &err)) {
        card_error(err);
        return;
    }

    printf("\n");
    card_top("RANKING", BOLD_MAGENTA);
    row("", "");
    row(fmt("%s%3s %-16s %8s   %-8s %s%s", DIM,
            "#", "STUDENT", "POINTS", "MEDAL", "WHERE", RS), "");
    row_dashes();

    snprintf(copy, sizeof copy, "%s", reply);
    char *save = NULL;
    int rows = 0;
    for (char *line = strtok_r(copy, "\n", &save); line;
         line = strtok_r(NULL, "\n", &save)) {
        int r;
        char u[64], p[32], m[32], w[64];
        if (sscanf(line, "%d. %63s - %31s pts - %31s - %63[^\n]", &r, u, p, m, w) != 5)
            continue;
        const char *mc = strcmp(m, "-") == 0 ? GRAY : medal_colour(m);
        const char *wc = strcmp(w, "in library") == 0 ? GREEN : GRAY;
        row(fmt("%s%2d.%s %s%-16.16s%s %s%8s%s   %s%-8.8s%s %s%s%s",
                GRAY, r, RS,
                CYAN, u, RS,
                BOLD_YELLOW, p, RS,
                mc, m, RS,
                wc, w, RS), "");
        rows++;
    }
    if (!rows) row(fmt("%sThe ranking is empty.%s", GRAY, RS), "");

    row("", "");
    box_bottom();
}

/* ---- main -------------------------------------------------------------- */
int main(void) {
    colours();

    HOST = getenv("SERVER_HOST") ? getenv("SERVER_HOST") : "server-c";
    const char *ps = getenv("SERVER_PORT");
    PORT = ps ? atoi(ps) : 5001;
    USER = getenv("STUDENT") ? getenv("STUDENT") : "student_c";

    char line[32], msg[128], reply[2048];
    for (;;) {
        refresh();
        show_menu();
        printf("\n  %sChoose 1-5 ▸%s ", BOLD, RS);
        fflush(stdout);
        if (!fgets(line, sizeof line, stdin)) break;

        int choice = atoi(line);
        const char *err;
        if (choice == 1) {
            snprintf(msg, sizeof msg, "ENTER %s", USER);
            ask(msg, reply, sizeof reply);
            if (is_error(reply, &err))
                card_error(err);
            else
                card_message("LIBRARY STATUS", BOLD_GREEN, ok_text(reply),
                             "You are now earning points while you study.", GREEN);
            refresh();
        } else if (choice == 2) {
            snprintf(msg, sizeof msg, "EXIT %s", USER);
            ask(msg, reply, sizeof reply);
            if (is_error(reply, &err))
                card_error(err);
            else
                card_message("LIBRARY STATUS", BOLD_GREEN, ok_text(reply),
                             "Your points are safe. Come back soon!", YELLOW);
            refresh();
        } else if (choice == 3) {
            show_points();
        } else if (choice == 4) {
            show_ranking();
        } else if (choice == 5) {
            break;
        } else {
            printf("\n  %sPlease choose a number from 1 to 5.%s\n", RED, RS);
        }
    }
    printf("\n  %sBye! Keep studying.%s\n\n", DIM, RS);
    return 0;
}
