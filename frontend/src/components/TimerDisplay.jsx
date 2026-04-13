function TimerDisplay({ seconds }) {
  return (
    <div className="timer-display">
      <p>Allocated Green Time</p>
      <strong>{seconds}s</strong>
    </div>
  );
}

export default TimerDisplay;
