const places = {
  iroquois: { lat: 43.4795, lon: -79.7011},
  go:       { lat: 43.4545, lon: -79.6826},
  place:    { lat: 43.4618, lon: -79.6865},
  sheridan: { lat: 43.4689, lon: -79.6997},
  school:   { lat: 43.4795, lon: -79.7011},
  mall:     { lat: 43.4618, lon: -79.6865},
  house:    { lat: 43.4820, lon: -79.7060}
};

const saved = localStorage.getItem("savedHouse")
if (saved) {
  places.house = JSON.parse(saved);
}

document.getElementById("saveHouseBtn").addEventListener("click", () => {
  navigator.geolocation.getCurrentPosition((pos) => {
    places.house = {
      lat: pos.coords.latitude,
      lon: pos.coords.longitude
    };
    localStorage.setItem("savedHouse", JSON.stringify(places.house));
    alert("Saved your current location as My House!");
  });
});

const busSchedule = {
  "Route 14 - Lakeshore West": [0, 15, 30, 45],
  "Route 5 - Dundas": [5, 25, 45],
  "Route 13 - Westoak Trails": [10, 40]
};
function getMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function getMinutesUntilBus(route) {
  const now = new Date();
  const currentMin = now.getMinutes();
  const schedule = busSchedule[route];

  for (let min of schedule) {
    if (min > currentMin) {
      return min - currentMin;
    }
  }
  return (60 - currentMin) + schedule[0];
}
function updatePace() {
  const bus = document.getElementById("bus").value;
  const stopKey = document.getElementById("stop").value;
  const startKey = document.getElementById("start").value;
  const noTicket = document.getElementById("noTicket").checked;
  const output = document.getElementById("output");

  const stopCoords = places[stopKey];
  const busMins = getMinutesUntilBus(bus);

  function runMath(myCoords) {
    const meters = getMeters(myCoords.lat, myCoords.lon, stopCoords.lat, stopCoords.lon);
    const ticketBuffer = noTicket ? 2 : 0; // +2 mins if user still needs a ticket
    const timeLeft = busMins - ticketBuffer;

    // Average adult speeds in meters per minute
    const walkMins = meters / 83;     // ~5.0 km/h
    const jogMins = meters / 158;     // ~9.5 km/h
    const sprintMins = meters / 267;  // ~16.0 km/h

    if (timeLeft <= 0 || sprintMins > timeLeft) {
      output.className = "missed";
      output.textContent = `⏳ Catch Next Bus (${meters}m away, next ${bus} in ${busMins}m)`;
    } else if (walkMins <= timeLeft) {
      const wait = Math.floor(timeLeft - walkMins);
      output.className = "walk";
      output.textContent = wait > 0
        ? `🚶 WALK — Start walking in ${wait} min (${meters}m away, bus in ${busMins}m)`
        : `🚶 WALK NOW (${meters}m away, bus in ${busMins}m)`;
    } else if (jogMins <= timeLeft) {
      output.className = "jog";
      output.textContent = `🏃 JOG NOW! (${meters}m away, bus in ${busMins}m)`;
    } else {
      output.className = "sprint";
      output.textContent = `⚡ SPRINT NOW! (${meters}m away, bus in ${busMins}m)`;
    }
  }

  if (startKey === "gps") {
    output.textContent = "📍 Finding your GPS location...";
    navigator.geolocation.getCurrentPosition(
      (pos) => runMath({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => (output.textContent = "⚠️ GPS blocked — pick a place from the dropdown!")
    );
  } else {
    runMath(places[startKey]);
  }
}

document.getElementById("bus").addEventListener("change", updatePace);
document.getElementById("stop").addEventListener("change", updatePace);
document.getElementById("start").addEventListener("change", updatePace);
document.getElementById("noTicket").addEventListener("change", updatePace);

updatePace();
