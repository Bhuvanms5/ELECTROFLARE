/**
 * AMBULINK - ESP32 Patient Telemetry Simulation & Transmission Sketch
 * 
 * This sketch connects to WiFi and streams live patient vitals (Heart Rate, SPO2, 
 * Blood Pressure, and Status) directly to Firebase Realtime Database every 2 seconds.
 * 
 * Dependencies:
 * - "Firebase ESP32 Client" (by Mobizt) - Install via Arduino IDE Library Manager
 * 
 * Hardware Config (Optional):
 * - MAX30102 sensor connected to I2C pins (SDA: GPIO21, SCL: GPIO22)
 * - OLED Display 128x64 connected to I2C pins
 */

#include <WiFi.h>
#include <FirebaseESP32.h>
#include "secrets.h"

// 1. WiFi Network Credentials from secrets.h
const char* ssid = SECRET_WIFI_SSID;
const char* password = SECRET_WIFI_PASSWORD;

// 2. Firebase Database Credentials from secrets.h
const char* firebaseApiKey = SECRET_FIREBASE_API_KEY;
const char* firebaseDbUrl = SECRET_FIREBASE_DATABASE_URL;

// Firebase Data object and configurations
FirebaseData firebaseData;
FirebaseAuth auth;
FirebaseConfig config;

unsigned long sendDataPrevMillis = 0;
const long interval = 2000; // Streaming interval: every 2 seconds

void setup() {
  Serial.begin(115200);
  
  // Connect to WiFi network
  WiFi.begin(ssid, password);
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(300);
  }
  Serial.println();
  Serial.print("Connected successfully with local IP: ");
  Serial.println(WiFi.localIP());

  // Configure Firebase Credentials
  config.api_key = firebaseApiKey;
  config.database_url = firebaseDbUrl;

  // Initialize Firebase Connection
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
}

void loop() {
  // Execute transmission loop periodically every 2 seconds
  if (millis() - sendDataPrevMillis > interval || sendDataPrevMillis == 0) {
    sendDataPrevMillis = millis();

    if (Firebase.ready()) {
      // Simulate live biometric readings
      int spo2 = random(87, 100);       // Oxygen Saturation Range: 87% - 99%
      int heartRate = random(55, 131);  // Pulse Rate Range: 55 bpm - 130 bpm
      
      // Select simulated blood pressure range
      String bloodPressure = "120/80";
      int bpSelect = random(0, 3);
      if (bpSelect == 1) bloodPressure = "118/75";
      else if (bpSelect == 2) bloodPressure = "132/85";

      // Compute dynamic telemetry status state rules
      String status = "NORMAL";
      if (spo2 < 90 || heartRate > 120 || heartRate < 60) {
        status = "CRITICAL";
      } else if (heartRate < 65) {
        status = "LOW BPM";
      }

      // 5% chance of simulating sensor-off scenario ("NO FINGER")
      if (random(0, 20) == 0) {
        status = "NO FINGER";
      }

      // Create JSON payload
      FirebaseJson json;
      json.set("heartRate", heartRate);
      json.set("spo2", spo2);
      json.set("bloodPressure", bloodPressure);
      json.set("status", status);

      Serial.println("------------------------------------");
      Serial.println("Streaming Telemetry to Firebase RTDB...");
      Serial.print("Heart Rate: "); Serial.print(heartRate); Serial.println(" bpm");
      Serial.print("SPO2: "); Serial.print(spo2); Serial.println("%");
      Serial.print("Blood Pressure: "); Serial.println(bloodPressure);
      Serial.print("Status: "); Serial.println(status);

      // Stream to endpoint: /ambulances/AMB101
      if (Firebase.updateNode(firebaseData, "/ambulances/AMB101", json)) {
        Serial.println("Telemetry successfully transmitted to database endpoint.");
      } else {
        Serial.print("Connection Error: ");
        Serial.println(firebaseData.errorReason());
      }
    }
  }
}
