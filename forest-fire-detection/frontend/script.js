const resultDiv = document.getElementById('result');
const tempInput = document.getElementById('temperature');
const humidityInput = document.getElementById('humidity');
const flameStatusUl = document.getElementById('flameStatus');
const smokeStatusUl = document.getElementById('smokeStatus');

const btnCharts = document.getElementById('btnCharts');
const btnExport = document.getElementById('btnExport');
const btnDarkMode = document.getElementById('btnDarkMode');

let logs = [];

async function fetchLatest() {
  try {
    const response = await fetch('http://localhost:5000/latest');

    if (!response.ok) {
      showWaitingState();
      return;
    }

    const data = await response.json();
    updateSensorDisplay(data);

    logs.push({
      timestamp: new Date().toISOString(),
      temperature: data.temperature,
      humidity: data.humidity,
      flame_values: data.flame_values,
      smoke_values: data.smoke_values,
      fire_risk: data.fire_risk
    });

  } catch (error) {
    showError("⚠️ Error connecting to server.");
    console.error(error);
  }
}

function updateSensorDisplay(data) {
  if (!data || !data.temperature || !data.humidity) {
    showWaitingState();
    return;
  }

  tempInput.value = data.temperature;
  humidityInput.value = data.humidity;

  flameStatusUl.innerHTML = '';
  data.flame_values.forEach((value, index) => {
    const li = document.createElement('li');
    li.textContent = `Flame Sensor ${index + 1}: ${value ? '🔥 Fire Detected' : '✅ No flame'}`;
    li.className = value ? 'red' : 'green';
    flameStatusUl.appendChild(li);
  });

  smokeStatusUl.innerHTML = '';
  data.smoke_values.forEach((value, index) => {
    const li = document.createElement('li');
    li.textContent = `Smoke Sensor ${index + 1}: ${value}`;
    smokeStatusUl.appendChild(li);
  });

  if (data.fire_risk === 1) {
    resultDiv.textContent = '🔥 Fire Risk Detected!';
    resultDiv.className = 'result-box red';
  } else if (data.fire_risk === 0) {
    resultDiv.textContent = '✅ No Fire Risk';
    resultDiv.className = 'result-box green';
  } else {
    resultDiv.textContent = 'Waiting for fire prediction...';
    resultDiv.className = 'result-box';
  }
}

function showWaitingState() {
  tempInput.value = '';
  humidityInput.value = '';
  flameStatusUl.innerHTML = '';
  smokeStatusUl.innerHTML = '';
  resultDiv.textContent = 'Waiting for sensor data...';
  resultDiv.className = 'result-box';
}

function showError(message) {
  tempInput.value = '';
  humidityInput.value = '';
  flameStatusUl.innerHTML = '';
  smokeStatusUl.innerHTML = '';
  resultDiv.textContent = message;
  resultDiv.className = 'result-box red';
}

btnDarkMode.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  if (document.body.classList.contains('dark-mode')) {
    btnDarkMode.textContent = '☀️ Light Mode';
  } else {
    btnDarkMode.textContent = '🌙 Dark Mode';
  }
});

btnCharts.addEventListener('click', () => {
  alert('Real-time charts feature coming soon!');
});

btnExport.addEventListener('click', () => {
  if (logs.length === 0) {
    alert('No data to export yet.');
    return;
  }
  const csv = convertLogsToCSV(logs);
  downloadCSV(csv, 'fire_detection_logs.csv');
});

function convertLogsToCSV(logs) {
  const headers = [
    'Timestamp',
    'Temperature',
    'Humidity',
    'Flame Sensor 1',
    'Flame Sensor 2',
    'Flame Sensor 3',
    'Flame Sensor 4',
    'Smoke Sensor 1',
    'Smoke Sensor 2',
    'Smoke Sensor 3',
    'Smoke Sensor 4',
    'Fire Risk'
  ];
  const rows = logs.map(log => [
    log.timestamp,
    log.temperature,
    log.humidity,
    ...log.flame_values,
    ...log.smoke_values,
    log.fire_risk
  ]);

  let csvContent = headers.join(',') + '\n';
  rows.forEach(row => {
    csvContent += row.join(',') + '\n';
  });
  return csvContent;
}

function downloadCSV(csv, filename) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

setInterval(fetchLatest, 5000);
fetchLatest();
