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
    throw new Error('Daycare service on port 8081 is unavailable. Start it and try again.', { cause: error })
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
    throw new Error('Recommendations are unavailable right now.', { cause: error })
  }

  if (!response.ok) {
    throw new Error('Recommendations are unavailable right now.')
  }

  return response.json()
}

export async function parsePriorityRequest(requestText, signal) {
  let response
  try {
    response = await fetch('/api/recommendations/parse-priorities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestText }),
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Ollama could not suggest priorities. You can set the sliders yourself.', { cause: error })
  }

  if (!response.ok) {
    throw new Error('Ollama could not suggest priorities. You can set the sliders yourself.')
  }

  return response.json()
}

export async function explainDaycares(requestText, daycares, signal) {
  let response
  try {
    response = await fetch('/api/recommendations/explanations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestText, daycares }),
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('AI explanations are unavailable right now.', { cause: error })
  }

  if (!response.ok) {
    throw new Error('AI explanations are unavailable right now.')
  }

  return response.json()
}
