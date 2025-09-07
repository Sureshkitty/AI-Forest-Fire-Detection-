import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import joblib

data = pd.DataFrame({
    'temperature': [30, 35, 40, 45, 50, 60, 55, 70, 65, 75],
    'humidity':    [80, 70, 60, 50, 40, 30, 35, 20, 25, 15],
    'smoke':       [100, 150, 200, 250, 300, 400, 350, 500, 450, 550],
    'fire':        [0, 0, 0, 1, 1, 1, 1, 1, 1, 1]
})

X = data[['temperature', 'humidity', 'smoke']]
y = data['fire']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

joblib.dump(model, 'ai_model/fire_model.pkl')
print("Model trained and saved as 'fire_model.pkl'")
