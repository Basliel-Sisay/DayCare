import { useEffect, useState } from 'react'
import DaycareCard from '../components/DaycareCard.jsx'
import DaycareMap from '../components/DaycareMap.jsx'
import PrioritySliders from '../components/PrioritySliders.jsx'
import { findNearbyDaycares, recommendDaycares } from '../api/daycareApi.js'
import { useLocation } from '../hooks/useLocation.js'

function HomePage() {
  const { location, locationPending, usingFallback } = useLocation()
  const [radiusKm, setRadiusKm] = useState(5)
  const [priorities, setPriorities] = useState({ price: 3, neatness: 3, care: 4, distance: 4 })
  const [searchVersion, setSearchVersion] = useState(0)
  const [searchState, setSearchState] = useState({ key: '', status: 'loading', results: [], error: '' })
  const [recommendationState, setRecommendationState] = useState({ key: '', status: 'loading', daycares: [], message: '' })

  const searchKey = location
    ? `${location.latitude}:${location.longitude}:${radiusKm}:${searchVersion}`
    : ''
  const loading = locationPending || !location || searchState.key !== searchKey || searchState.status === 'loading'
  const error = loading ? '' : searchState.error
  const nearbyDaycares = !loading && !error && searchState.key === searchKey ? searchState.results : []
  const noPrioritySelected = Object.values(priorities).every((weight) => weight === 0)
  const recommendationKey = location
    ? `${location.latitude}:${location.longitude}:${radiusKm}:${Object.values(priorities).join(':')}`
    : ''
  const recommendationMatches = recommendationState.key === recommendationKey
  const recommendationLoading = !noPrioritySelected
    && (!recommendationMatches || recommendationState.status === 'loading')
  const recommendationError = !noPrioritySelected
    && recommendationMatches
    && recommendationState.status === 'error'
  const displayedDaycares = recommendationMatches && recommendationState.status === 'success'
    ? recommendationState.daycares
    : nearbyDaycares

  useEffect(() => {
    if (!location) return undefined

    const controller = new AbortController()
    const key = `${location.latitude}:${location.longitude}:${radiusKm}:${searchVersion}`

    findNearbyDaycares(location.latitude, location.longitude, radiusKm, controller.signal)
      .then((results) => {
        if (!controller.signal.aborted) {
          setSearchState({ key, status: 'success', results, error: '' })
        }
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError' && !controller.signal.aborted) {
          setSearchState({
            key,
            status: 'error',
            results: [],
            error: requestError.message || 'We could not load daycares. Check your connection and try again.',
          })
        }
      })

    return () => controller.abort()
  }, [location, radiusKm, searchVersion])

  useEffect(() => {
    if (!location || noPrioritySelected) return undefined

    const controller = new AbortController()
    const key = `${location.latitude}:${location.longitude}:${radiusKm}:${Object.values(priorities).join(':')}`

    recommendDaycares(location.latitude, location.longitude, radiusKm, priorities, controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) {
          setRecommendationState({
            key,
            status: 'success',
            daycares: response.daycares || [],
            message: response.message || '',
          })
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setRecommendationState({ key, status: 'error', daycares: [], message: '' })
        }
      })

    return () => controller.abort()
  }, [location, radiusKm, priorities, noPrioritySelected])

  const retrySearch = () => {
    if (location) setSearchVersion((version) => version + 1)
  }

  const updatePriority = (name, value) => {
    setPriorities((current) => ({ ...current, [name]: value }))
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="/" aria-label="Care Near Me home">
          <span className="brand-mark" aria-hidden="true">C</span>
          <span>Care Near Me</span>
        </a>
        <span className="header-place">Addis Ababa</span>
      </header>

      <main>
        <section className="intro" aria-labelledby="page-title">
          <p className="eyebrow">A little closer to peace of mind</p>
          <h1 id="page-title">Find care close to home</h1>
          <p className="intro-copy">Explore daycare options around you in Addis Ababa.</p>
        </section>

        <section className="search-panel" aria-label="Search area">
          <div className="search-location">
            <span className="location-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" />
                <circle cx="12" cy="9" r="2.3" />
              </svg>
            </span>
            <div>
              <span className="field-label">Searching around</span>
              <strong>{locationPending ? 'Finding your location...' : usingFallback ? 'Central Addis Ababa' : 'Your location'}</strong>
            </div>
          </div>

          <label className="radius-control" htmlFor="radius">
            <span className="radius-heading">
              <span className="field-label">Search radius</span>
              <strong>{radiusKm} km</strong>
            </span>
            <input
              id="radius"
              type="range"
              min="1"
              max="20"
              step="1"
              value={radiusKm}
              onChange={(event) => setRadiusKm(Number(event.target.value))}
              aria-label="Search radius in kilometers"
            />
            <span className="range-limits"><span>1 km</span><span>20 km</span></span>
          </label>
        </section>

        <PrioritySliders priorities={priorities} onChange={updatePriority} />

        {usingFallback && (
          <p className="location-note" role="status">
            Location access was declined or unavailable. Showing daycares near central Addis Ababa.
          </p>
        )}

        <section className="results-section" aria-labelledby="results-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Your neighborhood</p>
              <h2 id="results-title">Nearby daycares</h2>
            </div>
            {!loading && !error && <span className="result-count">{displayedDaycares.length} found</span>}
          </div>

          {noPrioritySelected && (
            <p className="recommendation-note" role="status">
              Set at least one priority to see ranked results. Nearby daycares are shown by distance.
            </p>
          )}
          {!loading && recommendationLoading && nearbyDaycares.length > 0 && (
            <p className="recommendation-note" role="status">Updating ranked results. Nearby daycares remain available.</p>
          )}
          {!loading && recommendationError && (
            <p className="recommendation-note recommendation-warning" role="status">
              Recommendations are unavailable right now. Showing nearby daycares by distance.
            </p>
          )}
          {recommendationMatches && recommendationState.status === 'success' && recommendationState.message && (
            <p className="recommendation-note" role="status">{recommendationState.message}</p>
          )}

          <div className="results-layout">
            <div className="daycare-list" aria-live="polite" aria-busy={loading || locationPending}>
              {locationPending && <div className="state-card"><span className="spinner" aria-hidden="true" />Finding your location...</div>}
              {!locationPending && loading && <div className="state-card"><span className="spinner" aria-hidden="true" />Searching nearby daycares...</div>}
              {!locationPending && error && (
                <div className="state-card state-error" role="alert">
                  <strong>Search unavailable</strong>
                  <p>{error}</p>
                  <button className="secondary-button" type="button" onClick={retrySearch}>Try again</button>
                </div>
              )}
              {!locationPending && !loading && !error && displayedDaycares.length === 0 && (
                <div className="state-card empty-state">
                  <span className="empty-mark" aria-hidden="true">+</span>
                  <strong>No daycares nearby</strong>
                  <p>Try a wider search radius to see more options.</p>
                </div>
              )}
              {!locationPending && !loading && !error && displayedDaycares.map((result) => (
                <DaycareCard key={result.daycare.id} result={result} />
              ))}
            </div>

            <aside className="map-panel" aria-label="Map of nearby daycares">
              <DaycareMap location={location} results={displayedDaycares} radiusKm={radiusKm} />
              <p className="map-caption">Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors</p>
            </aside>
          </div>
        </section>
      </main>

      <footer className="site-footer">A thoughtful start for your family.</footer>
    </div>
  )
}

export default HomePage
