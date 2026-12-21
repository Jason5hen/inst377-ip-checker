const checkButton = document.getElementById("check");
const saveButton = document.getElementById("save");
const results = document.getElementById("results");
const message = document.getElementById("status");
const historyStatus = document.getElementById("historyStatus");
let currentCheck;
let map;
let chart;

function showMap(check) {
  const box = document.getElementById("map");
  const lat = parseFloat(check.latitude);
  const lng = parseFloat(check.longitude);
  if (
    !window.L ||
    isNaN(lat) ||
    isNaN(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  )
    return;

  box.hidden = false;
  //start over if we check a different network
  if (map) map.remove();
  map = L.map("map").setView([lat, lng], 10);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  L.marker([lat, lng]).addTo(map);
}

function showChart(checks) {
  const box = document.getElementById("chartBox");
  box.hidden = !window.Chart || checks.length === 0;
  if (box.hidden) return;

  //count each saved check once, even if the provider repeats
  let yes = 0;
  let no = 0;
  let unknown = 0;
  for (let i = 0; i < checks.length; i++) {
    const result = proxyText(checks[i].proxy);
    if (result === "Yes") {
      yes++;
    } else if (result === "No") {
      no++;
    } else {
      unknown++;
    }
  }

  if (chart) chart.destroy();
  //the chart draws its own text
  Chart.defaults.color = "#00ff41";
  Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
  chart = new Chart(document.getElementById("chart"), {
    type: "bar",
    data: {
      labels: ["Proxy detected", "No proxy detected", "Unknown"],
      datasets: [
        {
          label: "Saved checks",
          data: [yes, no, unknown],
          backgroundColor: ["#00ff41", "#00b83a", "#86ffac"],
          maxBarThickness: 32,
        },
      ],
    },
    options: {
      indexAxis: "y",
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          beginAtZero: true,
          ticks: { precision: 0 },
          grid: { color: "#104426" },
        },
        y: { grid: { color: "#104426" } },
      },
    },
  });
}

function proxyText(proxy) {
  //unknown doesn't mean no
  if (proxy === null) return "Unknown";
  if (proxy) return "Yes";
  return "No";
}

async function checkIP() {
  checkButton.disabled = true;
  saveButton.hidden = true;
  results.hidden = true;
  document.getElementById("map").hidden = true;
  message.textContent = "Scanning network...";

  try {
    const response = await fetch("/scan");
    if (!response.ok) throw new Error();
    currentCheck = await response.json();

    document.getElementById("ip").textContent = currentCheck.ip;
    let place = "Unknown";
    if (currentCheck.city && currentCheck.country) {
      place = currentCheck.city + ", " + currentCheck.country;
    } else if (currentCheck.city) {
      place = currentCheck.city;
    } else if (currentCheck.country) {
      place = currentCheck.country;
    }
    document.getElementById("location").textContent = place;
    document.getElementById("isp").textContent = currentCheck.isp || "Unknown";
    document.getElementById("proxy").textContent = proxyText(
      currentCheck.proxy,
    );
    results.hidden = false;
    saveButton.hidden = false;
    message.textContent = "Check complete.";
    showMap(currentCheck);
  } catch (error) {
    message.textContent = "Could not check your IP. Please try again.";
  }
  checkButton.disabled = false;
}

async function saveCheck() {
  checkButton.disabled = true;
  saveButton.disabled = true;
  message.textContent = "Saving...";

  try {
    //only send the four things we want in the table
    const response = await fetch("/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        city: currentCheck.city,
        country: currentCheck.country,
        isp: currentCheck.isp,
        proxy: currentCheck.proxy,
      }),
    });
    if (!response.ok) throw new Error();
    message.textContent = "Check saved.";
    saveButton.hidden = true;
    await loadHistory();
  } catch (error) {
    message.textContent = "Could not save this check. Please try again.";
  }
  saveButton.disabled = false;
  checkButton.disabled = false;
}

async function loadHistory() {
  const table = document.getElementById("history");
  historyStatus.textContent = "Loading saved checks...";
  try {
    const response = await fetch("/history");
    if (!response.ok) throw new Error();
    const checks = await response.json();

    //clear the old rows so they don't show up twice
    table.textContent = "";
    checks.forEach((check) => {
      const row = document.createElement("tr");
      const date = new Date(check.created_at).toLocaleString();
      const values = [
        date,
        check.city,
        check.country,
        check.isp,
        proxyText(check.proxy),
      ];
      values.forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value || "Unknown";
        row.appendChild(cell);
      });
      table.appendChild(row);
    });
    historyStatus.textContent = checks.length ? "" : "No saved checks yet.";
    showChart(checks);
  } catch (error) {
    historyStatus.textContent =
      "Could not load saved checks. Refresh to try again.";
  }
}

checkButton.onclick = checkIP;
saveButton.onclick = saveCheck;
window.onload = loadHistory;
