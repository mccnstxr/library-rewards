window.LR_DOCS = {
  title: "Library Rewards",
  subtitle: "Documentation",
  version: "v1.0",
  order: [
    "overview",
    "install",
    "configure",
    "usage",
    "dashboard",
    "architecture",
    "python",
    "c",
    "tcp-udp",
    "troubleshooting",
    "presentation"
  ],
  pages: {
    overview: {
      file: "index.html",
      title: "Overview",
      group: "Getting started",
      desc: "What Library Rewards is, what the six containers do, and how to use these docs.",
      keywords: "introduction what is library rewards project containers docker mysql python c udp tcp points student library timeline",
      sections: [
        "What this project is",
        "The story in one minute",
        "The six containers",
        "Who owns which student",
        "How points work",
        "The message language",
        "Where to go next",
        "A note about your friend's slides"
      ]
    },
    install: {
      file: "install.html",
      title: "Installation",
      group: "Getting started",
      desc: "Run the project on an Ubuntu Server virtual machine (VMware or VirtualBox) or on Windows with WSL 2.",
      keywords: "install setup docker desktop windows 11 wsl2 ubuntu server virtual machine virtualbox vmware clone git env build compose up prerequisites requirements first run hello-world hyperv powershell ansible",
      sections: [
        "Choose your platform",
        "Before you begin",
        "Path A — Ubuntu Server in a virtual machine",
        "Path B — Windows with WSL",
        "Step 1 — Check your machine",
        "Step 2 — Install Docker",
        "Step 3 — Get the code",
        "Step 4 — The .env file (optional)",
        "Step 5 — Build and start",
        "Step 6 — Check that everything is ready",
        "Step 7 — Open the dashboard",
        "Step 8 — Test the servers without a client",
        "Step 9 — Run your first client",
        "If something goes wrong"
      ]
    },
    configure: {
      file: "configure.html",
      title: "Configuration",
      group: "Getting started",
      desc: "Understand and change the .env file, docker-compose.yml, ports, student lists and the database schema.",
      keywords: "configure config env docker-compose ports network my_users database schema init.sql mysql timezone rebuild settings",
      sections: [
        "How configuration works",
        "The .env file",
        "docker-compose.yml in plain English",
        "Ports and the network",
        "Who owns which student: MY_USERS",
        "The database schema",
        "Changing a setting and rebuilding",
        "Time zone"
      ]
    },
    usage: {
      file: "usage.html",
      title: "Using the system",
      group: "Getting started",
      desc: "Start a client, use the menu, watch points grow, and run the five-minute demo.",
      keywords: "usage use client menu enter exit points ranking demo walkthrough reset database screenshots run student rank get nc netcat",
      sections: [
        "Starting a client",
        "The menu",
        "Walkthrough: a student earns points",
        "The ranking",
        "Resetting the data",
        "The five-minute demo",
        "Taking screenshots"
      ]
    },
    dashboard: {
      file: "dashboard.html",
      title: "Monitoring dashboard",
      group: "Getting started",
      desc: "The server-side Library Monitor: watch students enter, earn points and leave, with time in and time out.",
      keywords: "dashboard monitor monitoring server realtime live points inside status time in out entered left browser 8080 library monitor read only viewer",
      sections: [
        "What it shows",
        "The demo that answers the question",
        "Why it is a separate container",
        "If you cannot see it"
      ]
    },
    architecture: {
      file: "architecture.html",
      title: "Architecture",
      group: "How it works",
      desc: "The containers, the network, the database table, the message protocol and the 30-second tick.",
      keywords: "architecture design containers network bridge database table user_scores protocol commands ranking ownership sequence request",
      sections: [
        "The big picture",
        "Container by container",
        "The network",
        "The database table",
        "The protocol",
        "The 30-second tick",
        "Owners and permissions",
        "Timestamps and time zone",
        "One request, step by step"
      ]
    },
    python: {
      file: "python.html",
      title: "Python side (UDP)",
      group: "How it works",
      desc: "server.py and client.py explained function by function, plus the UDP loop and the points thread.",
      keywords: "python udp server client 5002 server.py client.py thread connect handle ranking timeout retry faiq rank get enter exit sock_dgram update_points set_status",
      sections: [
        "What the Python side does",
        "The files",
        "server.py, function by function",
        "client.py, function by function",
        "The UDP loop explained",
        "The 30-second thread",
        "Try it yourself",
        "Questions you should be able to answer"
      ]
    },
    c: {
      file: "c.html",
      title: "C side (TCP)",
      group: "How it works",
      desc: "server.c and client.c explained, plus the socket call order, the accept loop and pthread.",
      keywords: "c tcp server client 5001 socket bind listen accept recv send close pthread libmariadb adam handshake rank get enter exit update_points updater is_mine set_status db_connect accept loop gcc",
      sections: [
        "What the C side does",
        "The files",
        "server.c, function by function",
        "The socket calls in order",
        "The 30-second thread",
        "The accept loop",
        "client.c, function by function",
        "Try it yourself",
        "Questions you should be able to answer"
      ]
    },
    "tcp-udp": {
      file: "tcp-udp.html",
      title: "TCP vs UDP",
      group: "How it works",
      desc: "The comparison, why the project uses both, and how to capture packets for the report.",
      keywords: "tcp udp comparison packet capture tcpdump bridge handshake syn ack retransmit packets wireshark",
      sections: [
        "TCP and UDP in one picture",
        "Side-by-side comparison",
        "Why this project uses both",
        "Capturing packets",
        "What the capture shows",
        "The mistake to avoid"
      ]
    },
    troubleshooting: {
      file: "troubleshooting.html",
      title: "Troubleshooting",
      group: "Reference",
      desc: "Fix the common failures, do a full reset, and use the command cheat sheet.",
      keywords: "troubleshooting errors fix reset cheat sheet commands logs docker compose down volume netcat nc sql ssh putty vmware ip timeout tty tmux openssh",
      sections: [
        "First three checks",
        "SSH and the virtual machine",
        "Common problems and fixes",
        "Full reset",
        "Command cheat sheet"
      ]
    },
    presentation: {
      file: "presentation.html",
      title: "Presentation day",
      group: "Reference",
      desc: "Checklist, demo script, talking points, likely questions and the grading rubric.",
      keywords: "presentation demo rubric marks questions answers checklist talking points lecturer viva",
      sections: [
        "Before you present",
        "The demo script",
        "Talking points",
        "Likely questions",
        "If something breaks on stage",
        "The grading rubric",
        "One sentence to end on"
      ]
    }
  }
};
