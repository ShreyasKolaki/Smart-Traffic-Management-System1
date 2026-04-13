function TrafficLightCard({ lane, active, children }) {
  return (
    <article
      className={`traffic-card ${active ? "active" : ""}`}
      style={{ animationDelay: `${(lane.charCodeAt(0) - 65) * 140}ms` }}
    >
      <div className="traffic-card-header">
        <div>
          <p className="card-label">Lane</p>
          <h3>{lane}</h3>
        </div>
        <div className="signal-stack" aria-label={`Signal status for lane ${lane}`}>
          <span className="signal red" />
          <span className={`signal yellow ${!active ? "glow" : ""}`} />
          <span className={`signal green ${active ? "glow" : ""}`} />
        </div>
      </div>
      {children}
    </article>
  );
}

export default TrafficLightCard;
