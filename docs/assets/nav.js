window.LR_DOCS = {
  title: "Library Rewards",
  subtitle: "Documentation",
  version: "v1.0",
  order: [
    "overview",
    "install",
    "usage",
    "architecture",
    "troubleshooting"
  ],
  pages: {
    overview: {
      file: "index.html",
      title: "Overview",
      group: "Start here",
      desc: "What Library Rewards is, the students, the containers, and how points work.",
      keywords: "overview introduction quick start students containers points earn library",
      sections: [
        "Quick start",
        "The students",
        "The containers",
        "How points work",
        "What to read next"
      ]
    },
    install: {
      file: "install.html",
      title: "Installation",
      group: "Start here",
      desc: "Install on an Ubuntu Server VM or on Windows with WSL 2.",
      keywords: "install setup ubuntu virtual machine vmware virtualbox windows wsl docker clone build",
      sections: [
        "Path A — Ubuntu Server VM",
        "Path B — Windows with WSL 2",
        "Get the code",
        "Run it",
        "Open the dashboard",
        "Start a client",
        "If something goes wrong"
      ]
    },
    usage: {
      file: "usage.html",
      title: "Using the system",
      group: "Using it",
      desc: "Start a client, use the menu, watch a student earn points, and run the demo.",
      keywords: "usage client menu enter exit points ranking dashboard reset demo screenshots",
      sections: [
        "Starting a client",
        "The menu",
        "Watch a student earn points",
        "The ranking",
        "The dashboard",
        "Resetting the data",
        "The demo",
        "Screenshots to take"
      ]
    },
    architecture: {
      file: "architecture.html",
      title: "How it works",
      group: "Using it",
      desc: "The containers, the database, the protocol, the 30-second tick and TCP vs UDP.",
      keywords: "architecture containers database user_scores protocol enter exit get rank tick tcp udp compare",
      sections: [
        "The big picture",
        "The database",
        "The protocol",
        "The 30-second tick",
        "TCP vs UDP",
        "Timestamps",
        "One request, step by step"
      ]
    },
    troubleshooting: {
      file: "troubleshooting.html",
      title: "Troubleshooting",
      group: "Reference",
      desc: "Fix the common problems, do a full reset, and find every command.",
      keywords: "troubleshooting errors fix reset commands logs database nc tcpdump permission denied wsl",
      sections: [
        "First three checks",
        "Common problems",
        "Full reset",
        "Commands",
        "Look inside the database",
        "Test a server directly",
        "Packet capture"
      ]
    }
  }
};
