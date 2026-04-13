function LaneStatsCard({ lane, vehicles, greenTime, percentage }) {
  return (
    <div className="lane-stats">
      <div className="stat-row">
        <span>Lane {lane} Vehicles</span>
        <strong>{vehicles}</strong>
      </div>
      <div className="stat-row">
        <span>Predicted Green</span>
        <strong>{greenTime}s</strong>
      </div>
      <div className="stat-row">
        <span>Green Share</span>
        <strong>{percentage}%</strong>
      </div>
    </div>
  );
}

export default LaneStatsCard;
