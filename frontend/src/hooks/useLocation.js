import { useEffect, useState } from 'react'

const fallbackLocation = { latitude: 9.03, longitude: 38.75 }

export function useLocation() {
  const [location, setLocation] = useState(() => (
    navigator.geolocation ? null : fallbackLocation
  ))
  const [locationPending, setLocationPending] = useState(() => Boolean(navigator.geolocation))
  const [usingFallback, setUsingFallback] = useState(() => !navigator.geolocation)

  useEffect(() => {
    if (!navigator.geolocation) return undefined

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocation({ latitude: coords.latitude, longitude: coords.longitude })
        setUsingFallback(false)
        setLocationPending(false)
      },
      () => {
        setLocation(fallbackLocation)
        setUsingFallback(true)
        setLocationPending(false)
      },
      { enableHighAccuracy: false, maximumAge: 300000, timeout: 10000 },
    )

    return undefined
  }, [])

  return { location, locationPending, usingFallback }
}
