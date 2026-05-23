# 🚑 AMBULINK

AMBULINK is a low-cost real-time ambulance patient monitoring system built during a hackathon to help hospitals monitor patient vitals before ambulance arrival.

The system uses an ESP32, MAX30102 sensor, OLED display, Firebase Realtime Database, and a hospital dashboard to stream live patient vitals during ambulance transit.

---

## 🏆 Achievement

🥈 2nd Place — Hackathon Winner

---

## 💡 Problem Statement

During emergency transport, hospitals often receive little or no patient vital information before arrival. This delays treatment preparation and emergency response.

AMBULINK solves this by allowing hospitals to monitor live patient vitals in real time during ambulance transit.

---

## ⚙️ Features

- Real-time heart rate monitoring
- Estimated SpO2 monitoring
- Live ambulance activation system
- Firebase Realtime Database integration
- Hospital emergency dashboard
- OLED live display inside ambulance
- Low-cost hardware setup
- Realtime emergency monitoring

---

## 🔌 Hardware Used

- ESP32
- MAX30102 Pulse Oximeter Sensor
- SSD1306 OLED Display
- Firebase Realtime Database

---

## 🌐 Software Stack

- React
- Tailwind CSS
- Firebase
- Framer Motion

---

## 📡 System Workflow

Patient Finger
↓
MAX30102 Sensor
↓
ESP32
↓
Firebase Realtime Database
↓
Hospital Dashboard

---

## 📂 Project Structure

```bash
AMBULINK/
├── hardware/
├── src/
├── docs/
├── .env.example
├── README.md
