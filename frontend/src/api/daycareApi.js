export async function findNearbyDaycares(latitude, longitude, radiusKm, signal) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    radiusKm: String(radiusKm),
  })
  let response
  try {
    response = await fetch(`/api/daycares/nearby?${params}`, { signal })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Daycare service on port 8081 is unavailable. Start it and try again.')
  }

  if (!response.ok) {
    throw new Error('Daycare service on port 8081 is unavailable. Start it and try again.')
  }

  return response.json()
}

export async function recommendDaycares(latitude, longitude, radiusKm, priorities, signal) {
  let response
  try {
    response = await fetch('/api/recommendations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ latitude, longitude, radiusKm, priorities }),
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Recommendations are unavailable right now.')
  }

  if (!response.ok) {
    throw new Error('Recommendations are unavailable right now.')
  }

  return response.json()
}
