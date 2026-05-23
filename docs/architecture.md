# AMBULINK - System Architecture & Technical Specifications

AMBULINK utilizes a dual-engine architecture comprising an edge-telemetry micro-controller array and a high-frequency real-time web portal sync server to monitor patients before they arrive at the Emergency Room.

---

## 🛰 Edge Hardware Specifications

### 1. Pin Layout & Sensor Wiring
The microcontroller interacts with the biometric array via high-speed **I2C communication channels**.

| Component | ESP32 Pin | Sensor Pin | Purpose |
| :--- | :--- | :--- | :--- |
| **MAX30102** | `GPIO21 (SDA)` | `SDA` | Serial Data line for pulse and blood oxygenation sensor. |
| **MAX30102** | `GPIO22 (SCL)` | `SCL` | Serial Clock line for pulse and blood oxygenation sensor. |
| **MAX30102** | `3V3` | `VIN` | Logic level input power (3.3V). |
| **MAX30102** | `GND` | `GND` | Common ground reference. |
| **SSD1306 OLED** | `GPIO21 (SDA)` | `SDA` | I2C Data interface for local telemetry display. |
| **SSD1306 OLED** | `GPIO22 (SCL)` | `SCL` | I2C Clock interface for local telemetry display. |
| **SSD1306 OLED** | `3V3` | `VCC` | Local display power. |
| **SSD1306 OLED** | `GND` | `GND` | Common ground reference. |

---

## 🌐 Communication Topology
```mermaid
graph TD
    A["MAX30102 Sensor"] -->|Raw Biometrics| B["ESP32 Microcontroller"]
    B -->|Local Render| C["SSD1306 OLED Display"]
    B -->|WebSocket stream / 2s| D["Firebase Realtime Database"]
    D -->|onValue Event Listener| E["Hospital Web Dashboard (Vite + React)"]
    F["Firebase Firestore"] -->|Pre-Arrival Timeline & Patient Dossiers| E
```

---

## ⚡ Realtime Streaming Metrics
Vitals are updated in the cloud every **2 seconds**:
1. **Heart Rate (BPM)**: Dynamic rate computation from infrared waveform reflection peaks.
2. **SPO2 (Blood Oxygen %)**: Ratio of red light absorption vs. infrared light absorption.
3. **Blood Pressure (mmHg)**: Estimated pre-computed base curves compared with historical client clinical records.
4. **Active State / Alert**: Instant warning triggers (e.g. `CRITICAL` for SpO2 < 90% or Pulse > 120 bpm, and `NO FINGER` for sensor-disconnected states).
