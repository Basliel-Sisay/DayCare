export async function findNearbyDaycares(latitude, longitude, radiusKm, signal) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    radiusKm: String(radiusKm),
  })
  const response = await fetch(`/api/daycares/nearby?${params}`, { signal })

  if (!response.ok) {
    throw new Error(`Daycare search failed with status ${response.status}`)
  }

  return response.json()
}
