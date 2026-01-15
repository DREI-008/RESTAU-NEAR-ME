const express = require('express');
const cors = require('cors');
const path = require('path');
const restaurants = require('./restaurants.json');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Haversine pour calculer la distance entre deux points
function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = deg => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// API: /api/restaurants?lat=...&lng=...&maxDistance=...
app.get('/api/restaurants', (req, res) => {
  const { lat, lng, maxDistance = 5 } = req.query;
  if (!lat || !lng) {
    return res.status(400).json({ error: 'lat et lng sont requis' });
  }

  const userLat = parseFloat(lat);
  const userLng = parseFloat(lng);
  const maxD = parseFloat(maxDistance);

  const results = restaurants
    .map(r => {
      const d = distanceKm(userLat, userLng, r.lat, r.lng);
      return { ...r, distance: d };
    })
    .filter(r => r.distance <= maxD)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 10);

  res.json(results);
});

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});