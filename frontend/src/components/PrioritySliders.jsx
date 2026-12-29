const priorityOptions = [
  { key: 'price', label: 'Price', hint: 'Give lower monthly prices more weight.' },
  { key: 'neatness', label: 'Neatness', hint: 'Give neatness ratings more weight.' },
  { key: 'care', label: 'Care', hint: 'Give care ratings more weight.' },
  { key: 'distance', label: 'Distance', hint: 'Give closer daycares more weight.' },
]

function PrioritySliders({ priorities, onChange }) {
  return (
    <section className="priority-panel" aria-labelledby="priority-title">
      <div className="priority-heading">
        <div>
          <p className="eyebrow">Make it yours</p>
          <h2 id="priority-title">What matters most?</h2>
        </div>
        <p className="priority-scale">0 means not a priority, 5 means highest priority</p>
      </div>
      <div className="priority-grid">
        {priorityOptions.map(({ key, label, hint }) => (
          <label className="priority-control" htmlFor={`priority-${key}`} key={key}>
            <span className="priority-label-row">
              <span className="priority-label">{label}</span>
              <span className="priority-value">{priorities[key]} / 5</span>
            </span>
            <span className="priority-hint">{hint}</span>
            <input
              id={`priority-${key}`}
              type="range"
              min="0"
              max="5"
              step="1"
              value={priorities[key]}
              onChange={(event) => onChange(key, Number(event.target.value))}
              aria-label={`${label} priority, ${priorities[key]} out of 5`}
            />
          </label>
        ))}
      </div>
    </section>
  )
}

export default PrioritySliders
