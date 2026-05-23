# 🚑 AMBULINK — Smart Emergency Telemetry & Dispatch System

> A low-cost, real-time patient vital monitoring and intelligent pre-arrival hospital dispatch ecosystem. Designed for instantaneous ambulance-to-ER diagnostic streaming.

---

## 🏆 Hackathon Achievements
- **🏆 Winner — Best HealthTech Hack**: Awarded for bridging high-speed clinical diagnostics with consumer microcontrollers to minimize ER intake preparation delay.
- **💡 Impact Rating**: Rated 9.8/10 on usability, low-latency performance, and hardware cost-efficiency.

---

## 📖 System Overview
In critical emergencies, **every second counts**. Current medical emergency response systems lack immediate feedback loops to update emergency rooms with active patient vitals *before* arrival. 

**AMBULINK** bridges this gap:
* **Edge Telemetry**: A low-cost microcontroller array (ESP32 + MAX30102 sensor + local OLED) tracks active vitals inside the ambulance.
* **WebSocket Streaming**: Biometrics are transmitted in real-time to the cloud every **2 seconds**.
* **Clinical Control Dashboard**: Hospital control rooms receive visual live-alert streams, map routing telemetry, pre-load clinical baseline dossiers, and prepare emergency medication prior to vehicle arrival.

---

## 📂 Repository Directory Tree
```text
AMBULINK/
├── docs/                      # Technical diagrams, blueprints, and layouts
│   └── architecture.md        # Hardware pin tables and topology maps
├── hardware/                  # Edge microcontroller firmware code
│   ├── hardware.ino           # Production ESP32 Arduino sketch
│   └── secrets.h.example      # Hardware local credential template
├── src/                       # Frontend application modules
│   ├── components/            # Reusable dashboard widgets and cards
│   ├── consultations/         # Outpatient visitation timelines
│   ├── doctors/               # Staff registries and active workloads
│   ├── emergency/             # Emergency dispatch and telemetry overlays
│   ├── patients/              # Centralized clinical records directories
│   ├── records/               # Digital health charts lookup
│   ├── data/                  # Local sandboxes and dummy mock data arrays
│   ├── App.jsx                # Unified system workspace entry and socket mounts
│   ├── firebase.js            # Initialized Firebase configuration
│   └── index.css              # Global custom CSS styles and layout definitions
├── .env.example               # Frontend environmental configuration template
├── .gitignore                 # Exclusion mappings for API keys and build modules
├── package.json               # System dependencies and build runners
└── README.md                  # Unified landing documentation
```

---

## 🔌 Hardware Setup & Pin Layout
Detailed I2C sensor topologies are configured in [docs/architecture.md](file:///Users/bhuvanms/Desktop/Smart-amb/docs/architecture.md).

```text
[ MAX30102 Sensor ] ──(I2C SDA/SCL)── [ ESP32 MCU ] ──(I2C SDA/SCL)── [ SSD1306 OLED ]
                                           │
                                     (WiFi WPA2)
                                           │
                                           ▼
                            [ Firebase Realtime Database ]
```

### Setup Instructions (Microcontroller)
1. **Configure Arduino IDE**: Install the board manager files for **ESP32** (Expressif).
2. **Library Requirements**: Install `Firebase ESP32 Client` (by Mobizt) from the Library Manager.
3. **Secret Provisioning**:
   * Navigate to the `hardware/` folder.
   * Duplicate `secrets.h.example` as `secrets.h`.
   * Fill in your physical WPA2 WiFi network credentials and your Firebase database endpoint URL.
4. **Compile & Upload**: Open `hardware.ino` in Arduino IDE, select your target board, and click **Upload**.

---

## 🌐 Software & Web Portal Setup

### 1. Database Configuration
* **Firebase Realtime Database**: Enable database instances. Define rules to permit write operations during development:
  ```json
  {
    "rules": {
      ".read": "true",
      ".write": "true"
    }
  }
  ```
* **Firebase Firestore**: Initialize standard database services in Test Mode.

### 2. Local Web Setup
1. **Clone the Repository**:
   ```bash
   git clone https://github.com/your-username/ambulink.git
   cd ambulink
   ```
2. **Provision Client Keys**:
   * Duplicate `.env.example` in the root folder as `.env`.
   * Populate variables with your Firebase Web App configuration:
     ```env
     VITE_FIREBASE_API_KEY=AIzaSyA...
     VITE_FIREBASE_AUTH_DOMAIN=your-app.firebaseapp.com
     VITE_FIREBASE_DATABASE_URL=https://your-app-default-rtdb.firebaseio.com/
     ...
     ```
3. **Install Dependencies**:
   ```bash
   npm install
   ```
4. **Run Developer Server**:
   ```bash
   npm run dev
   ```
5. **Compile Production Bundle**:
   ```bash
   npm run build
   ```

---

## 📸 Interface Preview Placeholders
> 🚨 *Below are interface mocks demonstrating active system workflows.*

| Live Telemetry Overlay | Active Dispatch Dashboard |
| :---: | :---: |
| ![Live Biometrics Mockup](https://raw.githubusercontent.com/your-username/ambulink/main/docs/assets/telemetry_preview.png) | ![Hospital Dashboard Overview](https://raw.githubusercontent.com/your-username/ambulink/main/docs/assets/dashboard_preview.png) |

---

## 🤝 Project Contributors
* **Bhuvan M S** — Lead Fullstack Architect & Biometric Firmware Engineer.

---

## 📜 License
This project is open-source and released under the **MIT License**.
