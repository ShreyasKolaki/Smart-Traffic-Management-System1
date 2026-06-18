import { useState, useEffect, useRef } from "react";
import { predictTraffic } from "../services/api.js";

const initialForm = {
  lane_a: 20,
  lane_b: 12,
  lane_c: 28,
  lane_d: 9,
  time_of_day: 18,
  day_type: "weekday"
};

function Dashboard() {
  const [formData, setFormData] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [simulationState, setSimulationState] = useState("standby"); // standby | running
  const [activeLaneIndex, setActiveLaneIndex] = useState(0);
  const [timer, setTimer] = useState(0);
  const [clock, setClock] = useState(new Date().toLocaleTimeString());

  // Refs to avoid stale closures in effects
  const stateRef = useRef(simulationState);
  const resultRef = useRef(result);
  const activeLaneIndexRef = useRef(activeLaneIndex);

  useEffect(() => {
    stateRef.current = simulationState;
    resultRef.current = result;
    activeLaneIndexRef.current = activeLaneIndex;
  }, [simulationState, result, activeLaneIndex]);

  // Clock
  useEffect(() => {
    const interval = setInterval(() => {
      setClock(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch Prediction Helper
  const fetchPrediction = async (dataPayload) => {
    try {
      const res = await predictTraffic(dataPayload);
      setResult(res);
      return res;
    } catch (error) {
      console.error("Failed to fetch prediction", error);
      return null;
    }
  };

  // Initial Fetch
  useEffect(() => {
    fetchPrediction(formData).then((res) => {
      if (res) {
        setTimer(res.signal_timings[res.priority_order[0]]);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerateTraffic = () => {
    const randomHour = Math.floor(Math.random() * 24);
    const isPeakHour = (randomHour >= 7 && randomHour <= 10) || (randomHour >= 17 && randomHour <= 20);
    const isMidTraffic = randomHour >= 11 && randomHour <= 16;

    const createLaneCount = () => {
      if (isPeakHour) return Math.floor(Math.random() * 56) + 40;
      if (isMidTraffic) return Math.floor(Math.random() * 36) + 20;
      return Math.floor(Math.random() * 20) + 5;
    };

    const newData = {
      lane_a: createLaneCount(),
      lane_b: createLaneCount(),
      lane_c: createLaneCount(),
      lane_d: createLaneCount(),
      time_of_day: randomHour,
      day_type: Math.random() > 0.75 ? "weekend" : "weekday"
    };
    
    setFormData(newData);
    return newData;
  };

  const handleGenerateClick = async () => {
    const newData = handleGenerateTraffic();
    const res = await fetchPrediction(newData);
    if (res && simulationState === "standby") {
      setActiveLaneIndex(0);
      setTimer(res.signal_timings[res.priority_order[0]]);
    }
  };

  const handleStart = async () => {
    // Fetch a fresh prediction using the latest manual inputs
    const currentRes = await fetchPrediction(formData);
    if (currentRes) {
      setActiveLaneIndex(0);
      setTimer(currentRes.signal_timings[currentRes.priority_order[0]]);
      setSimulationState("running");
    }
  };

  const handleStop = () => {
    setSimulationState("standby");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "day_type" ? value : Number(value)
    }));
  };

  // Main Simulation Loop
  useEffect(() => {
    let timeoutId;

    const tick = async () => {
      if (simulationState !== "running" || !result) return;

      if (timer > 1) {
        setTimer((t) => t - 1);
        timeoutId = setTimeout(tick, 1000);
      } else {
        // Timer reached 0
        const nextIndex = activeLaneIndex + 1;
        
        if (nextIndex < result.priority_order.length) {
          // Move to next lane in current cycle
          setActiveLaneIndex(nextIndex);
          setTimer(result.signal_timings[result.priority_order[nextIndex]]);
          timeoutId = setTimeout(tick, 1000);
        } else {
          // Cycle complete, fetch new prediction
          const newData = handleGenerateTraffic(); // Auto generate for continuous dynamic loop
          const newRes = await fetchPrediction(newData);
          if (newRes && stateRef.current === "running") {
            setActiveLaneIndex(0);
            setTimer(newRes.signal_timings[newRes.priority_order[0]]);
            timeoutId = setTimeout(tick, 1000);
          } else {
             // Fallback stop if fetching fails
             setSimulationState("standby");
          }
        }
      }
    };

    if (simulationState === "running") {
      timeoutId = setTimeout(tick, 1000);
    }

    return () => clearTimeout(timeoutId);
    // Note: deliberately avoiding result and activeLaneIndex in deps to manage it explicitly
  }, [simulationState, timer]); 

  // Helper to render traffic light lane
  const renderTrafficLight = (lane) => {
    if (!result) return null;
    
    const isCurrentActive = simulationState === "running" && result.priority_order[activeLaneIndex] === lane;
    const assignedTime = result.signal_timings[lane];
    
    return (
      <div className="signal-lane" key={lane}>
        <div className="lane-label">LANE {lane}</div>
        <div className="traffic-light-body">
          <div className={`light-bulb red ${!isCurrentActive ? "active" : ""}`}></div>
          <div className={`light-bulb green ${isCurrentActive ? "active" : ""}`}></div>
        </div>
        <div className="timer-text">
          {isCurrentActive ? timer : assignedTime}s
        </div>
      </div>
    );
  };

  return (
    <div className="dashboard-layout">
      <header className="dashboard-header">
        <div className="header-left">
          <div className="logo-icon">🚦</div>
          <div className="title-area">
            <h1>Smart Traffic Management</h1>
            <p>AI-Powered Signal Control</p>
          </div>
        </div>
        <div className="header-right">
          <div className={`status-pill ${simulationState === "running" ? "running" : ""}`}>
            <div className="status-dot"></div>
            {simulationState === "running" ? "Running" : "Standby"}
          </div>
          <div className="time-display">
            🕒 {clock}
          </div>
        </div>
      </header>

      <main className="main-content">
        <section className="card traffic-signals-card">
          <div className="card-header">
            <h2>🚦 Traffic Signals</h2>
          </div>
          <p className="card-subtitle">Real-time signal status across all lanes</p>
          
          <div className="signals-container">
            {["A", "B", "C", "D"].map(renderTrafficLight)}
          </div>
        </section>

        <div className="bottom-grid">
          <section className="card ai-decisions-card">
            <div className="card-header">
              <h2>🧠 AI Decisions</h2>
            </div>
            <p className="card-subtitle">Predicted congestion & signal optimization</p>
            
            {result ? (
              <>
                <div className="congestion-score">
                  <div className="score-label">Congestion Score</div>
                  <div className="score-value">
                    {Math.min(100, Math.round((result.total_vehicles / 120) * 100))}
                    <span className="score-max">/100</span>
                  </div>
                  <div className="score-bar-bg">
                    <div 
                      className="score-bar-fill" 
                      style={{ width: `${Math.min(100, (result.total_vehicles / 120) * 100)}%` }}
                    ></div>
                  </div>
                </div>

                <div className="priority-order">
                  <div className="priority-label">Priority Order</div>
                  <div className="priority-sequence">
                    {result.priority_order.map((lane, idx) => (
                      <div key={lane} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div className="priority-pill">{lane}</div>
                        {idx < 3 && <div className="priority-arrow">→</div>}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="assigned-times">
                  <div className="assigned-label">Assigned Signal Times</div>
                  {["A", "B", "C", "D"].map(lane => (
                    <div className="time-badge" key={lane}>
                      <span className="lane">Lane {lane}</span>
                      <span className="time">{result.signal_timings[lane]}s</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p>Loading...</p>
            )}
          </section>

          <section className="card controls-card">
            <div className="card-header">
              <h2>🎮 Controls</h2>
            </div>
            <p className="card-subtitle">Simulation & emergency controls</p>
            
            <div className="controls-actions">
              <button 
                className="btn btn-start" 
                onClick={handleStart} 
                disabled={simulationState === "running"}
              >
                ▶ Start
              </button>
              <button 
                className="btn btn-stop" 
                onClick={handleStop} 
                disabled={simulationState === "standby"}
              >
                ⏹ Stop
              </button>
            </div>

            <button 
              className="btn btn-generate" 
              onClick={handleGenerateClick}
              disabled={simulationState === "running"}
            >
              ⚡ Generate Traffic
            </button>

            <div className="inputs-grid">
              <div className="input-group">
                <label>Lane A</label>
                <input name="lane_a" type="number" min="0" value={formData.lane_a} onChange={handleChange} disabled={simulationState === "running"} />
              </div>
              <div className="input-group">
                <label>Lane B</label>
                <input name="lane_b" type="number" min="0" value={formData.lane_b} onChange={handleChange} disabled={simulationState === "running"} />
              </div>
              <div className="input-group">
                <label>Lane C</label>
                <input name="lane_c" type="number" min="0" value={formData.lane_c} onChange={handleChange} disabled={simulationState === "running"} />
              </div>
              <div className="input-group">
                <label>Lane D</label>
                <input name="lane_d" type="number" min="0" value={formData.lane_d} onChange={handleChange} disabled={simulationState === "running"} />
              </div>
              <div className="input-group">
                <label>Time of Day (0-23)</label>
                <input name="time_of_day" type="number" min="0" max="23" value={formData.time_of_day} onChange={handleChange} disabled={simulationState === "running"} />
              </div>
              <div className="input-group">
                <label>Day Type</label>
                <select name="day_type" value={formData.day_type} onChange={handleChange} disabled={simulationState === "running"}>
                  <option value="weekday">Weekday</option>
                  <option value="weekend">Weekend</option>
                  <option value="holiday">Holiday</option>
                </select>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
