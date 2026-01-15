const statusEl = document.getElementById('status');
const resultsEl = document.getElementById('results');
const locateBtn = document.getElementById('locateBtn');
const maxDistanceInput = document.getElementById('maxDistance');

function renderRestaurants(restos) {
  if (restos.length === 0) {
    resultsEl.innerHTML = '<p>Aucun restaurant trouvé dans ce rayon.</p>';
    return;
  }

  resultsEl.innerHTML = restos
    .map(
      r => `
      <article class="card">
        <h2>${r.name}</h2>
        <p>${r.type} – ${r.price}</p>
        <p>Note : ${r.rating} ⭐</p>
        <p>Distance : ${r.distance.toFixed(2)} km</p>
      </article>
    `
    )
    .join('');
}

async function fetchRestaurants(lat, lng) {
  const maxDistance = maxDistanceInput.value || 5;
  statusEl.textContent = 'Recherche des restaurants...';

  try {
    const res = await fetch(
      `/api/restaurants?lat=${lat}&lng=${lng}&maxDistance=${maxDistance}`
    );
    const data = await res.json();
    statusEl.textContent = `Résultats pour un rayon de ${maxDistance} km :`;
    renderRestaurants(data);
  } catch (err) {
    console.error(err);
    statusEl.textContent = 'Erreur lors de la récupération des données.';
  }
}

locateBtn.addEventListener('click', () => {
  if (!navigator.geolocation) {
    statusEl.textContent =
      'La géolocalisation n’est pas supportée par ce navigateur.';
    return;
  }

  statusEl.textContent = 'Récupération de ta position...';

  navigator.geolocation.getCurrentPosition(
    pos => {
      const { latitude, longitude } = pos.coords;
      fetchRestaurants(latitude, longitude);
    },
    err => {
      console.error(err);
      statusEl.textContent =
        'Impossible de récupérer ta position (permission refusée ?).';
    }
  );
});