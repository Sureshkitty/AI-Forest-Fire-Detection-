#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

const char* serverURL = "http://YOUR_PC_IP:5000/predict";

const int flamePins[4] = {34, 35, 32, 33};  // Digital
const int smokePins[4] = {36, 39, 25, 26};  // Analog (ADC1 only)

void setup() {
  Serial.begin(115200);
  for (int i = 0; i < 4; i++) {
    pinMode(flamePins[i], INPUT);
  }

  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConnected to WiFi. IP: " + WiFi.localIP().toString());
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    int flameValues[4];
    int smokeValues[4];
    float temperature = 45.0;
    float humidity = 30.0;

    for (int i = 0; i < 4; i++) {
      int rawFlame = digitalRead(flamePins[i]);
      flameValues[i] = (rawFlame == LOW) ? 1 : 0;
      smokeValues[i] = analogRead(smokePins[i]);
    }

    StaticJsonDocument<512> doc;
    doc["temperature"] = temperature;
    doc["humidity"] = humidity;

    JsonArray smokeArr = doc.createNestedArray("smoke_values");
    for (int i = 0; i < 4; i++) smokeArr.add(smokeValues[i]);

    JsonArray flameArr = doc.createNestedArray("flame_values");
    for (int i = 0; i < 4; i++) flameArr.add(flameValues[i]);

    String jsonData;
    serializeJson(doc, jsonData);

    HTTPClient http;
    http.begin(serverURL);
    http.addHeader("Content-Type", "application/json");

    int httpCode = http.POST(jsonData);
    Serial.println("Sending:");
    Serial.println(jsonData);
    Serial.println("Response Code: " + String(httpCode));

    if (httpCode > 0) {
      String response = http.getString();
      Serial.println("Server Response: " + response);
    } else {
      Serial.println("POST Failed");
    }

    http.end();
  } else {
    Serial.println("WiFi Disconnected");
  }

  delay(10000); // Every 10 seconds
}
