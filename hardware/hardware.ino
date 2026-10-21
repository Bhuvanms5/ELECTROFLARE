#include <Wire.h>
#include <WiFi.h>
#include <Firebase_ESP_Client.h>

#include "MAX30105.h"
#include "spo2_algorithm.h"

#include <OneWire.h>
#include <DallasTemperature.h>

#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#include "secrets.h"

// =====================================================
// BROWNOUT DISABLE
// =====================================================

#include "soc/soc.h"
#include "soc/rtc_cntl_reg.h"

// =====================================================
// I2C PINS
// =====================================================

#define SDA_PIN 21
#define SCL_PIN 22

// DS18B20 waterproof temperature probe
#define DS18B20_PIN 4

OneWire oneWire(DS18B20_PIN);
DallasTemperature temperatureSensor(&oneWire);

float temperatureC = NAN;
bool temperatureValid = false;
bool temperatureConversionPending = false;
unsigned long temperatureRequestTime = 0;
unsigned long lastTemperatureRequest = 0;
const unsigned long temperatureInterval = 2000;
const unsigned long temperatureConversionTime = 200; // 10-bit conversion

// =====================================================
// OLED
// =====================================================

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_ADDRESS 0x3C

Adafruit_SSD1306 display(
  SCREEN_WIDTH,
  SCREEN_HEIGHT,
  &Wire,
  -1
);

bool oledDetected = false;

// =====================================================
// MAX30102
// =====================================================

MAX30105 particleSensor;

#define BUFFER_LENGTH 100

uint32_t irBuffer[BUFFER_LENGTH];
uint32_t redBuffer[BUFFER_LENGTH];

int32_t spo2 = 0;
int8_t validSPO2 = 0;

int32_t heartRate = 0;
int8_t validHeartRate = 0;

bool max30102Detected = false;

// =====================================================
// WIFI
// =====================================================

const char* ssid = SECRET_WIFI_SSID;
const char* password = SECRET_WIFI_PASSWORD;

// =====================================================
// FIREBASE
// =====================================================

const char* firebaseApiKey =
  SECRET_FIREBASE_API_KEY;

const char* firebaseDbUrl =
  SECRET_FIREBASE_DATABASE_URL;

FirebaseData firebaseData;
FirebaseAuth auth;
FirebaseConfig config;

// =====================================================
// TIMING
// =====================================================

unsigned long lastFirebaseUpdate = 0;

const unsigned long firebaseInterval = 2000;

// =====================================================
// OLED FUNCTION
// =====================================================

void updateOLED()
{
  if (!oledDetected)
  {
    return;
  }

  display.clearDisplay();

  display.setTextColor(SSD1306_WHITE);

  // ---------------------------------------------------
  // Title
  // ---------------------------------------------------

  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println("AMBULINK");

  display.drawLine(
    0,
    10,
    127,
    10,
    SSD1306_WHITE
  );

  // ---------------------------------------------------
  // Wi-Fi
  // ---------------------------------------------------

  display.setCursor(0, 12);

  if (WiFi.status() == WL_CONNECTED)
  {
    display.println("WiFi: Connected");
  }
  else
  {
    display.println("WiFi: Offline");
  }

  // ---------------------------------------------------
  // MAX30102
  // ---------------------------------------------------

  display.setCursor(0, 22);

  if (max30102Detected)
  {
    display.println("MAX: Detected");
  }
  else
  {
    display.println("MAX: Not Found");
  }

  // ---------------------------------------------------
  // Heart Rate
  // ---------------------------------------------------

  display.setCursor(0, 32);
  display.print("HR: ");

  if (
    max30102Detected &&
    validHeartRate
  )
  {
    display.print(heartRate);
    display.println(" BPM");
  }
  else
  {
    display.println("-- BPM");
  }

  // ---------------------------------------------------
  // SpO2
  // ---------------------------------------------------

  display.setCursor(0, 42);
  display.print("SpO2: ");

  if (
    max30102Detected &&
    validSPO2
  )
  {
    display.print(spo2);
    display.println("%");
  }
  else
  {
    display.println("--%");
  }

  // ---------------------------------------------------
  // Temperature
  // ---------------------------------------------------

  display.setCursor(0, 52);
  display.print("Temp: ");

  if (temperatureValid)
  {
    display.print(temperatureC, 1);
    display.println(" C");
  }
  else
  {
    display.println("--.- C");
  }

  display.display();
}

// =====================================================
// TEMPERATURE UPDATE FUNCTION
// =====================================================

void updateTemperature()
{
  unsigned long now = millis();

  // Read the completed asynchronous conversion.
  if (
    temperatureConversionPending &&
    now - temperatureRequestTime >= temperatureConversionTime
  )
  {
    float reading = temperatureSensor.getTempCByIndex(0);

    if (
      reading != DEVICE_DISCONNECTED_C &&
      reading >= -55.0f &&
      reading <= 125.0f
    )
    {
      temperatureC = reading;
      temperatureValid = true;

      Serial.print("Temperature: ");
      Serial.print(temperatureC, 1);
      Serial.println(" C");
    }
    else
    {
      temperatureValid = false;
      Serial.println("DS18B20: No valid reading (check probe/wiring).");
    }

    temperatureConversionPending = false;
  }

  // Start the next conversion without blocking the MAX30102 loop.
  if (
    !temperatureConversionPending &&
    now - lastTemperatureRequest >= temperatureInterval
  )
  {
    temperatureSensor.requestTemperatures();
    temperatureRequestTime = now;
    lastTemperatureRequest = now;
    temperatureConversionPending = true;
  }
}

// =====================================================
// FIREBASE FUNCTION
// =====================================================

void sendToFirebase()
{
  if (WiFi.status() != WL_CONNECTED)
  {
    return;
  }

  if (!Firebase.ready())
  {
    Serial.println("Firebase not ready.");
    return;
  }

  FirebaseJson json;

  // ---------------------------------------------------
  // Heart Rate
  // ---------------------------------------------------

  if (
    max30102Detected &&
    validHeartRate
  )
  {
    json.set(
      "heartRate",
      heartRate
    );
  }
  else
  {
    json.set(
      "heartRate",
      0
    );
  }

  // ---------------------------------------------------
  // SpO2
  // ---------------------------------------------------

  if (
    max30102Detected &&
    validSPO2
  )
  {
    json.set(
      "spo2",
      spo2
    );
  }
  else
  {
    json.set(
      "spo2",
      0
    );
  }

  // ---------------------------------------------------
  // Temperature
  // ---------------------------------------------------

  if (temperatureValid)
  {
    json.set("temperatureC", temperatureC);
  }
  else
  {
    json.set("temperatureC", 0);
  }

  json.set("temperatureValid", temperatureValid);

  // ---------------------------------------------------
  // Blood Pressure
  // ---------------------------------------------------

  json.set(
    "bloodPressure",
    "N/A"
  );

  // ---------------------------------------------------
  // Status
  // ---------------------------------------------------

  String status = "NO FINGER";

  if (
    max30102Detected &&
    validHeartRate &&
    validSPO2
  )
  {
    if (
      spo2 < 90 ||
      heartRate > 120 ||
      heartRate < 60
    )
    {
      status = "CRITICAL";
    }
    else if (heartRate < 65)
    {
      status = "LOW BPM";
    }
    else
    {
      status = "NORMAL";
    }
  }

  json.set(
    "status",
    status
  );

  // ---------------------------------------------------
  // Send to Firebase
  // ---------------------------------------------------

  if (
    Firebase.RTDB.updateNode(
      &firebaseData,
      "/ambulances/AMB101",
      &json
    )
  )
  {
    Serial.println(
      "Telemetry successfully transmitted."
    );
  }
  else
  {
    Serial.print(
      "Firebase Error: "
    );

    Serial.println(
      firebaseData.errorReason()
    );
  }
}

// =====================================================
// SETUP
// =====================================================

void setup()
{
  // ===================================================
  // DISABLE BROWNOUT
  // ===================================================

  WRITE_PERI_REG(
    RTC_CNTL_BROWN_OUT_REG,
    0
  );

  // ===================================================
  // SERIAL
  // ===================================================

  Serial.begin(115200);

  delay(1000);

  Serial.println();
  Serial.println("==============================");
  Serial.println("      AMBULINK STARTING");
  Serial.println("==============================");

  // ===================================================
  // I2C
  // ===================================================

  Wire.begin(
    SDA_PIN,
    SCL_PIN
  );

  // ===================================================
  // STEP 1 - WIFI FIRST
  // ===================================================

  Serial.println();
  Serial.println("STEP 1: Starting Wi-Fi...");

  WiFi.mode(WIFI_STA);

  // Reduce Wi-Fi transmit power
  // to reduce current demand.
  WiFi.setTxPower(
    WIFI_POWER_2dBm
  );

  WiFi.setSleep(true);

  delay(500);

  Serial.print(
    "Connecting to Wi-Fi"
  );

  WiFi.begin(
    ssid,
    password
  );

  unsigned long wifiStartTime =
    millis();

  while (
    WiFi.status() != WL_CONNECTED &&
    millis() - wifiStartTime < 30000
  )
  {
    Serial.print(".");
    delay(500);
  }

  Serial.println();

  if (
    WiFi.status() == WL_CONNECTED
  )
  {
    Serial.println(
      "Wi-Fi connected."
    );

    Serial.print(
      "IP address: "
    );

    Serial.println(
      WiFi.localIP()
    );
  }
  else
  {
    Serial.println(
      "Wi-Fi connection failed."
    );

    Serial.println(
      "Continuing without Wi-Fi."
    );
  }

  // ===================================================
  // STEP 2 - OLED SECOND
  // ===================================================

  Serial.println();
  Serial.println(
    "STEP 2: Starting OLED..."
  );

  if (
    display.begin(
      SSD1306_SWITCHCAPVCC,
      OLED_ADDRESS
    )
  )
  {
    oledDetected = true;

    Serial.println(
      "OLED detected."
    );

    display.clearDisplay();

    display.setTextColor(
      SSD1306_WHITE
    );

    display.setTextSize(2);
    display.setCursor(10, 5);
    display.println("AMBULINK");

    display.setTextSize(1);
    display.setCursor(10, 30);

    if (
      WiFi.status() == WL_CONNECTED
    )
    {
      display.println(
        "WiFi Connected"
      );
    }
    else
    {
      display.println(
        "WiFi Offline"
      );
    }

    display.setCursor(10, 45);

    display.println(
      "Checking MAX..."
    );

    display.display();

    delay(1000);
  }
  else
  {
    oledDetected = false;

    Serial.println(
      "ERROR: OLED not detected!"
    );

    Serial.println(
      "Continuing to MAX30102."
    );
  }

  // ===================================================
  // STEP 3 - MAX30102 THIRD
  // ===================================================

  Serial.println();
  Serial.println(
    "STEP 3: Starting MAX30102..."
  );

  if (
    particleSensor.begin(
      Wire,
      I2C_SPEED_FAST
    )
  )
  {
    max30102Detected = true;

    Serial.println(
      "MAX30102 detected."
    );

    // -------------------------------------------------
    // MAX30102 CONFIGURATION
    // -------------------------------------------------

    byte ledBrightness = 60;
    byte sampleAverage = 4;
    byte ledMode = 2;
    byte sampleRate = 100;
    int pulseWidth = 411;
    int adcRange = 4096;

    particleSensor.setup(
      ledBrightness,
      sampleAverage,
      ledMode,
      sampleRate,
      pulseWidth,
      adcRange
    );

    Serial.println(
      "MAX30102 configured."
    );
  }
  else
  {
    max30102Detected = false;

    Serial.println(
      "MAX30102 NOT detected."
    );

    Serial.println(
      "Continuing without MAX30102."
    );
  }

  // ===================================================
  // STEP 4 - DS18B20 TEMPERATURE SENSOR
  // ===================================================

  Serial.println();
  Serial.println("STEP 4: Starting DS18B20 temperature sensor...");

  temperatureSensor.begin();
  temperatureSensor.setResolution(10);       // 10-bit, ~187.5 ms conversion
  temperatureSensor.setWaitForConversion(false); // Non-blocking conversion

  if (temperatureSensor.getDeviceCount() > 0)
  {
    Serial.println("DS18B20 detected.");
    temperatureSensor.requestTemperatures();
    temperatureRequestTime = millis();
    lastTemperatureRequest = temperatureRequestTime;
    temperatureConversionPending = true;
  }
  else
  {
    temperatureValid = false;
    Serial.println("DS18B20 NOT detected. Continuing without temperature.");
  }

  // ===================================================
  // STEP 5 - FIREBASE
  // ===================================================

  Serial.println();
  Serial.println("STEP 5: Starting Firebase...");

  if (
    WiFi.status() == WL_CONNECTED
  )
  {
    config.api_key =
      firebaseApiKey;

    config.database_url =
      firebaseDbUrl;

    // -------------------------------------------------
    // Firebase Anonymous Authentication
    // -------------------------------------------------

    Serial.println(
      "Authenticating with Firebase..."
    );

    if (
      Firebase.signUp(
        &config,
        &auth,
        "",
        ""
      )
    )
    {
      Serial.println(
        "Firebase authentication successful."
      );
    }
    else
    {
      Serial.print(
        "Firebase authentication failed: "
      );

      Serial.println(
        config.signer.signupError.message.c_str()
      );
    }

    // -------------------------------------------------
    // Start Firebase
    // -------------------------------------------------

    Firebase.begin(
      &config,
      &auth
    );

    Firebase.reconnectWiFi(true);

    Serial.println(
      "Firebase initialized."
    );
  }
  else
  {
    Serial.println(
      "Firebase skipped because Wi-Fi is offline."
    );
  }

  // ===================================================
  // SYSTEM READY
  // ===================================================

  Serial.println();
  Serial.println("==============================");
  Serial.println("       SYSTEM READY");
  Serial.println("==============================");

  // ---------------------------------------------------
  // Wi-Fi status
  // ---------------------------------------------------

  if (
    WiFi.status() == WL_CONNECTED
  )
  {
    Serial.println(
      "Wi-Fi: CONNECTED"
    );

    Serial.print(
      "IP: "
    );

    Serial.println(
      WiFi.localIP()
    );
  }
  else
  {
    Serial.println(
      "Wi-Fi: NOT CONNECTED"
    );
  }

  // ---------------------------------------------------
  // OLED status
  // ---------------------------------------------------

  if (oledDetected)
  {
    Serial.println(
      "OLED: DETECTED"
    );
  }
  else
  {
    Serial.println(
      "OLED: NOT DETECTED"
    );
  }

  // ---------------------------------------------------
  // MAX30102 status
  // ---------------------------------------------------

  if (max30102Detected)
  {
    Serial.println(
      "MAX30102: DETECTED"
    );
  }
  else
  {
    Serial.println(
      "MAX30102: NOT DETECTED"
    );
  }

  if (temperatureSensor.getDeviceCount() > 0)
  {
    Serial.println("DS18B20: DETECTED");
  }
  else
  {
    Serial.println("DS18B20: NOT DETECTED");
  }

  Serial.println();

  updateOLED();
}

// =====================================================
// LOOP
// =====================================================

void loop()
{
  // ===================================================
  // DS18B20 TEMPERATURE UPDATE
  // ===================================================

  updateTemperature();

  // ===================================================
  // MAX30102
  // ===================================================

  if (max30102Detected)
  {
    // -------------------------------------------------
    // Collect samples
    // -------------------------------------------------

    for (
      byte i = 0;
      i < BUFFER_LENGTH;
      i++
    )
    {
      while (
        particleSensor.available() == false
      )
      {
        particleSensor.check();
      }

      redBuffer[i] =
        particleSensor.getRed();

      irBuffer[i] =
        particleSensor.getIR();

      particleSensor.nextSample();
    }

    // -------------------------------------------------
    // Calculate HR and SpO2
    // -------------------------------------------------

    maxim_heart_rate_and_oxygen_saturation(
      irBuffer,
      BUFFER_LENGTH,
      redBuffer,
      &spo2,
      &validSPO2,
      &heartRate,
      &validHeartRate
    );
  }
  else
  {
    validHeartRate = 0;
    validSPO2 = 0;

    heartRate = 0;
    spo2 = 0;
  }

  // ===================================================
  // OLED
  // ===================================================

  updateOLED();

  // ===================================================
  // SERIAL OUTPUT
  // ===================================================

  Serial.println(
    "------------------------------------"
  );

  if (max30102Detected)
  {
    if (validHeartRate)
    {
      Serial.print(
        "Heart Rate: "
      );

      Serial.print(
        heartRate
      );

      Serial.println(
        " BPM"
      );
    }
    else
    {
      Serial.println(
        "Heart Rate: Invalid"
      );
    }

    if (validSPO2)
    {
      Serial.print(
        "SpO2: "
      );

      Serial.print(
        spo2
      );

      Serial.println(
        "%"
      );
    }
    else
    {
      Serial.println(
        "SpO2: Invalid"
      );
    }
  }
  else
  {
    Serial.println(
      "MAX30102: Not detected"
    );
  }

  if (temperatureValid)
  {
    Serial.print("Temperature: ");
    Serial.print(temperatureC, 1);
    Serial.println(" C");
  }
  else
  {
    Serial.println("Temperature: Invalid / sensor unavailable");
  }

  // ===================================================
  // FIREBASE
  // ===================================================

  if (
    WiFi.status() == WL_CONNECTED &&
    millis() - lastFirebaseUpdate >=
      firebaseInterval
  )
  {
    lastFirebaseUpdate =
      millis();

    sendToFirebase();
  }
}