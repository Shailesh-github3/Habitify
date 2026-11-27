import "./css/dashbox.css";

function Dashbox({ summary }) {
  const {
    completedToday = 0,
    remainingToday = 0,
    completionRateToday = 0,
    longestCurrentStreak = 0,
  } = summary || {};

  return (
    <div className="status-summary" style={{ marginTop: "20px" }}>
      <h1>Today&apos;s Progress</h1>
      <div className="status-counts">
        <div className="status-item">
          <span className="dot completed-dot"></span>
          <strong>Completed:</strong> {completedToday}
        </div>
        <div className="status-item">
          <span className="dot pending-dot"></span>
          <strong>Remaining:</strong> {remainingToday}
        </div>
        <div className="status-item">
          <span className="dot progress-dot"></span>
          <strong>Rate:</strong> {completionRateToday}%
        </div>
        <div className="status-item">
          <strong>Top Streak:</strong> {longestCurrentStreak}d
        </div>
      </div>
    </div>
  );
}

export default Dashbox;
