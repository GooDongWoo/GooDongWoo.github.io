---
title: "Edge-Cloud Hybrid AGV Control System"
summary: "Hybrid IoT AGV architecture combining deterministic Raspberry Pi edge control with an AWS EC2 C++ socket fleet monitoring server (SSAFY 3rd Place Academic Excellence)."
date: "2025-05-30"
draft: false
tags:
  - C++
  - Python
  - Raspberry Pi
  - AWS EC2
  - MQTT
  - MySQL
---

An Automated Guided Vehicle (AGV) control and fleet monitoring system developed during the **SSAFY Embedded Track**, where it earned **3rd Place Academic Excellence**.

### System Design

- **Edge Node (Raspberry Pi)**: Implemented a C++ multi-process AGV control daemon handling real-time driving commands, sensor telemetry, and local responsiveness.
- **Cloud Fleet Server (AWS EC2)**: Built a C++ socket and MQTT/WebSocket telemetry pipeline persisting operational data into MySQL for remote fleet monitoring.
- **Outcome**: Demonstrated deterministic edge responsiveness decoupled from cloud network latency. *(Repository is maintained privately per team policy.)*
