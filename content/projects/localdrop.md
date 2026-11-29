---
title: "LocalDrop"
subtitle: "Offline Local-Network File Transfer Desktop App"
link: "https://github.com/itsthemaverick/LocalDrop"
sourceRepository: "https://github.com/itsthemaverick/LocalDrop"
demoUrl: "https://itsthemaverick.github.io/LocalDrop-Downloader/"
featured: true
priority: 1
date: "2026-11-27"
ongoing: true
tech:
  - "Python"
  - "PyQt5"
  - "Flask"
  - "Werkzeug"
  - "Networking"
  - "PyInstaller"
  - "Inno Setup"
status: "shipped"
problem: "Moving files between a phone and a Windows or Linux computer often requires USB cables, internet access, or third-party cloud uploads."
solution: "An open-source desktop application with an embedded Flask/Werkzeug HTTP server and QR pairing that enables two-way transfers over local Wi-Fi or a mobile hotspot without internet access, cloud relays, or a companion mobile app."
contribution: "Designed and built the desktop GUI, embedded HTTP service, network/firewall diagnostics module (netdiag.py), automated unit tests, and Windows packaging pipeline."
decisions: "Bound Werkzeug to 0.0.0.0 with dynamic IPv4 adapter scoring to skip virtual interfaces (WSL, Hyper-V, VPNs); bridged worker threads to the PyQt5 UI via pyqtSignal and threading.Lock; enforced local-IP filtering, 160-bit launch tokens, executable extension blocking, and atomic .part + os.replace writes while explicitly documenting plain-HTTP LAN boundaries."
results: "Packaged as a frozen Windows executable and Inno Setup installer (v0.4.0); verified with 20 automated unit tests and offline mobile hotspot transfers."
---

Open-source Python desktop application (PyQt5 + embedded Flask/Werkzeug server) for two-way file transfers between phones and Windows/Linux computers over local Wi-Fi or mobile hotspots with no internet, cloud relay, or mobile app required.
