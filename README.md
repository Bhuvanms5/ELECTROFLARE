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


# 🚀 How to Run AMBULINK

## 1️⃣ Clone the Repository

```bash
git clone https://github.com/Bhuvanms5/ELECTROFLARE.git
cd ELECTROFLARE
```

---

# 🌐 Frontend Setup

## 2️⃣ Install Dependencies

```bash
npm install
```

---

## 3️⃣ Configure Environment Variables

Create a `.env` file in the root directory.

Example:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com/
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

---

## 4️⃣ Start Development Server

```bash
npm run dev
```

Frontend will start locally at:

```text
http://localhost:5173
```

---

# 🔥 Firebase Setup

## Realtime Database Rules (Development)

Go to Firebase Realtime Database → Rules

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

---

# 🔌 Hardware Setup (ESP32)

## Required Components

- ESP32
- MAX30102 Sensor
- SSD1306 OLED Display

---

## Install Arduino Libraries

Install from Arduino IDE Library Manager:

- Firebase ESP Client
- SparkFun MAX3010x
- heartRate
- Adafruit SSD1306
- Adafruit GFX

---

## Configure Hardware Secrets

Inside `hardware/` folder:

Rename:

```text
secrets.h.example
```

to:

```text
secrets.h
```

Then add:

```cpp
#define WIFI_SSID "your_wifi_name"
#define WIFI_PASSWORD "your_wifi_password"

#define API_KEY "your_firebase_api_key"

#define DATABASE_URL "your_realtime_database_url"
```

---

## Upload ESP32 Code

1. Open `hardware.ino`
2. Select ESP32 board
3. Select COM Port
4. Click Upload

---

# 📡 System Workflow

```text
Patient Finger
      ↓
MAX30102 Sensor
      ↓
ESP32
      ↓
Firebase Realtime Database
      ↓
Hospital Dashboard
```

---

# ✅ Features

- Real-time Heart Rate Monitoring
- Estimated SpO2 Monitoring
- Live Ambulance Activation
- Firebase Realtime Streaming
- Hospital Emergency Dashboard
- OLED Live Monitoring
- Low-Cost Hardware Architecture
