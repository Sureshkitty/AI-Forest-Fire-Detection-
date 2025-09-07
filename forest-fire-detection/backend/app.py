from flask import Flask, request, jsonify
import joblib
import numpy as np
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

model = joblib.load('../ai_model/fire_model.pkl')

latest_data = {
    'temperature': None,
    'humidity': None,
    'smoke_values': [],
    'flame_values': [],
    'fire_risk': None
}

@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()
    try:
        temperature = data['temperature']
        humidity = data['humidity']
        smoke_values = data['smoke_values']
        flame_values = data['flame_values']

        avg_smoke = sum(smoke_values) / len(smoke_values)

        features = np.array([[temperature, humidity, avg_smoke]])
        prediction = model.predict(features)

        latest_data['temperature'] = temperature
        latest_data['humidity'] = humidity
        latest_data['smoke_values'] = smoke_values
        latest_data['flame_values'] = flame_values
        latest_data['fire_risk'] = int(prediction[0])

        return jsonify({'fire_risk': int(prediction[0])})

    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/latest', methods=['GET'])
def latest():
    if latest_data['temperature'] is None:
        return jsonify({'message': 'No data received yet'}), 404
    return jsonify(latest_data)

if __name__ == '__main__':
    app.run(debug=True)
