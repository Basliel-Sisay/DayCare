function displayValue(value, format) {
  return value === null || value === undefined || value === '' ? 'unknown' : format(value)
}

function DaycareCard({ result, aiExplanation }) {
  const daycare = result.daycare

  return (
    <article className="daycare-card">
      <div className="card-topline">
        <span className="distance-label">{displayValue(result.distanceKm, (distance) => `${distance.toFixed(1)} km away`)}</span>
        {result.scorePercent !== undefined && (
          <span className="match-score">
            {result.scorePercent === null ? 'Score unknown' : `${result.scorePercent} / 100`}
          </span>
        )}
        {result.incomplete && <span className="incomplete-badge">INCOMPLETE</span>}
        {daycare.sample && <span className="sample-badge">SAMPLE</span>}
      </div>
      <h3>{daycare.name}</h3>
      <p className="daycare-address">{displayValue(daycare.address, (address) => address)}</p>
      <dl className="daycare-details">
        <div>
          <dt>Monthly price</dt>
          <dd>{displayValue(daycare.monthlyPrice, (price) => `${Number(price).toLocaleString()} ETB`)}</dd>
        </div>
        <div>
          <dt>Neatness</dt>
          <dd>{displayValue(daycare.neatnessRating, (rating) => `${rating} / 5`)}</dd>
        </div>
        <div>
          <dt>Care</dt>
          <dd>{displayValue(daycare.careRating, (rating) => `${rating} / 5`)}</dd>
        </div>
      </dl>
      {result.reason && <p className="score-reason">{result.reason}</p>}
      {aiExplanation && (
        <div className="ai-explanation">
          <span className="ai-generated-label">AI generated</span>
          <p>{aiExplanation}</p>
        </div>
      )}
    </article>
  )
}

export default DaycareCard
