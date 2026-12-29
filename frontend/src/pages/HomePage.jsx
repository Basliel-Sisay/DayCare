import { useEffect, useState } from 'react'
import DaycareCard from '../components/DaycareCard.jsx'
import DaycareMap from '../components/DaycareMap.jsx'
import PrioritySliders from '../components/PrioritySliders.jsx'
import {
  explainDaycares,
  findNearbyDaycares,
  parsePriorityRequest,
  recommendDaycares,
} from '../api/daycareApi.js'
import { useLocation } from '../hooks/useLocation.js'

const initialPriorities = { price: 3, neatness: 3, care: 4, distance: 4 }

function weightsKey(priorities) {
  return `${priorities.price}:${priorities.neatness}:${priorities.care}:${priorities.distance}`
}

function allWeightsAreZero(priorities) {
  return Object.values(priorities).every((weight) => weight === 0)
}

function HomePage() {
  const { location, locationPending, usingFallback } = useLocation()
  const [radiusKm, setRadiusKm] = useState(5)
  const [priorities, setPriorities] = useState(initialPriorities)
  const [parentRequest, setParentRequest] = useState('')
  const [parseState, setParseState] = useState({ status: 'idle', message: '' })
  const [submittedSearch, setSubmittedSearch] = useState(null)
  const [searchState, setSearchState] = useState({ key: '', status: 'loading', results: [], error: '' })
  const [recommendationState, setRecommendationState] = useState({ key: '', status: 'idle', daycares: [] })
  const [explanationState, setExplanationState] = useState({ key: '', status: 'idle', byDaycareId: {} })

  const searchKey = location
    ? `${location.latitude}:${location.longitude}:${radiusKm}`
    : ''
  const loading = locationPending || !location || searchState.key !== searchKey || searchState.status === 'loading'
  const error = loading ? '' : searchState.error
  const nearbyDaycares = !loading && !error && searchState.key === searchKey ? searchState.results : []

  const submittedKey = location && submittedSearch
    ? `${location.latitude}:${location.longitude}:${submittedSearch.radiusKm}:${weightsKey(submittedSearch.priorities)}:${submittedSearch.version}`
    : ''
  const recommendationMatches = Boolean(submittedKey) && recommendationState.key === submittedKey
  const submittedWeightsAreZero = submittedSearch && allWeightsAreZero(submittedSearch.priorities)
  const recommendationLoading = Boolean(submittedSearch)
    && !submittedWeightsAreZero
    && (!recommendationMatches || recommendationState.status === 'loading')
  const recommendationError = recommendationMatches && recommendationState.status === 'error'

  const searchHasUnsubmittedChanges = Boolean(submittedSearch) && (
    radiusKm !== submittedSearch.radiusKm
    || weightsKey(priorities) !== weightsKey(submittedSearch.priorities)
    || parentRequest.trim() !== submittedSearch.requestText
  )
  const waitingForSearch = parseState.status === 'ready' || searchHasUnsubmittedChanges
  const rankedResultsReady = recommendationMatches
    && recommendationState.status === 'success'
    && !waitingForSearch
  const displayedDaycares = rankedResultsReady ? recommendationState.daycares : nearbyDaycares
  const explanationsMatch = explanationState.key === submittedKey && rankedResultsReady
  const explanationLoading = explanationsMatch && explanationState.status === 'loading'
  const explanationUnavailable = explanationsMatch && explanationState.status === 'error'

  useEffect(() => {
    if (!location) return undefined

    const controller = new AbortController()
    const key = `${location.latitude}:${location.longitude}:${radiusKm}`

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
  }, [location, radiusKm])

  useEffect(() => {
    if (!location || !submittedSearch || allWeightsAreZero(submittedSearch.priorities)) return undefined

    const controller = new AbortController()
    const key = `${location.latitude}:${location.longitude}:${submittedSearch.radiusKm}:${weightsKey(submittedSearch.priorities)}:${submittedSearch.version}`

    recommendDaycares(
      location.latitude,
      location.longitude,
      submittedSearch.radiusKm,
      submittedSearch.priorities,
      controller.signal,
    ).then((response) => {
      if (controller.signal.aborted) return

      const rankedDaycares = response.daycares || []
      setRecommendationState({ key, status: 'success', daycares: rankedDaycares })

      if (rankedDaycares.length === 0) {
        setExplanationState({ key, status: 'success', byDaycareId: {} })
        return
      }

      setExplanationState({ key, status: 'loading', byDaycareId: {} })
      explainDaycares(submittedSearch.requestText, rankedDaycares.slice(0, 3), controller.signal)
        .then((explanationResponse) => {
          if (!controller.signal.aborted) {
            const byDaycareId = Object.fromEntries(
              (explanationResponse.explanations || []).map((item) => [item.daycareId, item.explanation]),
            )
            setExplanationState({ key, status: 'success', byDaycareId })
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setExplanationState({ key, status: 'error', byDaycareId: {} })
          }
        })
    }).catch(() => {
      if (!controller.signal.aborted) {
        setRecommendationState({ key, status: 'error', daycares: [] })
      }
    })

    return () => controller.abort()
  }, [location, submittedSearch])

  const handlePrioritySuggestion = async (event) => {
    event.preventDefault()
    if (!parentRequest.trim()) return

    setParseState({ status: 'loading', message: '' })
    try {
      const response = await parsePriorityRequest(parentRequest.trim())
      setPriorities(response.priorities)
      setParseState({
        status: 'ready',
        message: response.message || 'Review the sliders and press Search when ready.',
      })
    } catch (requestError) {
      setParseState({
        status: 'error',
        message: requestError.message || 'Ollama could not suggest priorities. You can set the sliders yourself.',
      })
    }
  }

  const handleSearch = () => {
    setSubmittedSearch((current) => ({
      priorities: { ...priorities },
      radiusKm,
      requestText: parentRequest.trim(),
      version: (current?.version || 0) + 1,
    }))
    setParseState({ status: 'idle', message: '' })
  }

  const updatePriority = (name, value) => {
    setPriorities((current) => ({ ...current, [name]: value }))
  }

  const currentWeightsAreZero = allWeightsAreZero(priorities)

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

        <form className="request-panel" onSubmit={handlePrioritySuggestion}>
          <label className="request-label" htmlFor="parent-request">Describe what matters for your daycare search</label>
          <textarea
            id="parent-request"
            rows="3"
            maxLength="500"
            value={parentRequest}
            onChange={(event) => setParentRequest(event.target.value)}
            placeholder="For example, I need affordable care close to home."
          />
          <div className="request-actions">
            <span className="request-hint">AI can suggest priorities from your request.</span>
            <button className="secondary-button" type="submit" disabled={!parentRequest.trim() || parseState.status === 'loading'}>
              {parseState.status === 'loading' ? 'Reading request...' : 'Suggest priorities'}
            </button>
          </div>
          {parseState.message && (
            <p className={parseState.status === 'error' ? 'request-message request-error' : 'request-message'} role="status">
              {parseState.message}
            </p>
          )}
        </form>

        <PrioritySliders priorities={priorities} onChange={updatePriority} />
        <div className="search-submit-row">
          <button className="primary-button" type="button" onClick={handleSearch}>
            Search daycares
          </button>
          {currentWeightsAreZero && (
            <span className="search-hint">Set at least one priority before ranking.</span>
          )}
        </div>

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

          {!submittedSearch && (
            <p className="recommendation-note" role="status">Review your priorities, then press Search to rank nearby daycares.</p>
          )}
          {submittedWeightsAreZero && (
            <p className="recommendation-note" role="status">Set at least one priority to see ranked results. Nearby daycares are shown by distance.</p>
          )}
          {waitingForSearch && submittedSearch && (
            <p className="recommendation-note" role="status">Your priorities or request changed. Press Search to update the ranked results.</p>
          )}
          {!loading && recommendationLoading && nearbyDaycares.length > 0 && !waitingForSearch && (
            <p className="recommendation-note" role="status">Ranking results. Nearby daycares remain available.</p>
          )}
          {!loading && recommendationError && !waitingForSearch && (
            <p className="recommendation-note recommendation-warning" role="status">Recommendations are unavailable. Showing nearby daycares by distance.</p>
          )}
          {explanationLoading && (
            <p className="recommendation-note" role="status">AI generated explanations are loading. Java scores and reasons are ready.</p>
          )}
          {explanationUnavailable && (
            <p className="recommendation-note recommendation-warning" role="status">AI explanations are unavailable. Java scores and reasons remain available.</p>
          )}

          <div className="results-layout">
            <div className="daycare-list" aria-live="polite" aria-busy={loading || recommendationLoading}>
              {locationPending && <div className="state-card"><span className="spinner" aria-hidden="true" />Finding your location...</div>}
              {!locationPending && loading && <div className="state-card"><span className="spinner" aria-hidden="true" />Searching nearby daycares...</div>}
              {!locationPending && error && (
                <div className="state-card state-error" role="alert">
                  <strong>Search unavailable</strong>
                  <p>{error}</p>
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
                <DaycareCard
                  key={result.daycare.id}
                  result={result}
                  aiExplanation={explanationsMatch ? explanationState.byDaycareId[result.daycare.id] : undefined}
                />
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
