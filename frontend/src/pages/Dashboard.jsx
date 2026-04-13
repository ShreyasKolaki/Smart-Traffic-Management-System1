import { useState } from "react";
import LaneStatsCard from "../components/LaneStatsCard";
import TimerDisplay from "../components/TimerDisplay";
import TrafficLightCard from "../components/TrafficLightCard";
import { predictTraffic } from "../services/api";

const scenarioMap = {
  rush_hour: {
    label: "Rush Hour",
    values: {
      lane_a: 62,
      lane_b: 48,
      lane_c: 81,
      lane_d: 39,
      time_of_day: 18,
      day_type: "weekday"
    }
  },
  school_zone: {
    label: "School Zone",
    values: {
      lane_a: 44,
      lane_b: 19,
      lane_c: 51,
      lane_d: 17,
      time_of_day: 8,
      day_type: "weekday"
    }
  },
  late_night: {
    label: "Late Night",
    values: {
      lane_a: 8,
      lane_b: 11,
      lane_c: 6,
      lane_d: 9,
      time_of_day: 23,
      day_type: "weekend"
    }
  },
  balanced_flow: {
    label: "Balanced Flow",
    values: {
      lane_a: 28,
      lane_b: 27,
      lane_c: 29,
      lane_d: 26,
      time_of_day: 14,
      day_type: "weekday"
    }
  }
};

const initialForm = {
  lane_a: 20,
  lane_b: 12,
  lane_c: 28,
  lane_d: 9,
  time_of_day: 18,
  day_type: "weekday"
};

const initialResult = {
  lane_inputs: {
    A: 20,
    B: 12,
    C: 28,
    D: 9
  },
  predicted_green_times: {
    A: 33.66,
    B: 20.19,
    C: 47.12,
    D: 15.03
  },
  allocation_percentages: {
    A: 28.91,
    B: 17.35,
    C: 40.55,
    D: 12.93
  },
  total_vehicles: 69,
  cycle_time: 150.75,
  green_time: 120.75,
  switching_time_total: 30,
  priority_order: ["C", "A", "B", "D"],
  signal_timings: {
    A: 34,
    B: 20,
    C: 47,
    D: 15
  }
};

function Dashboard() {
  const [formData, setFormData] = useState(initialForm);
  const [result, setResult] = useState(initialResult);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedScenario, setSelectedScenario] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: name === "day_type" ? value : Number(value)
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await predictTraffic(formData);
      setResult(data);
    } catch (submitError) {
      setError(submitError.message || "Unable to fetch prediction.");
    } finally {
      setLoading(false);
    }
  };

  const generateFakeTraffic = () => {
    const randomHour = Math.floor(Math.random() * 24);
    const isPeakHour = (randomHour >= 7 && randomHour <= 10) || (randomHour >= 17 && randomHour <= 20);
    const isMidTraffic = randomHour >= 11 && randomHour <= 16;

    const createLaneCount = () => {
      if (isPeakHour) {
        return Math.floor(Math.random() * 56) + 40;
      }
      if (isMidTraffic) {
        return Math.floor(Math.random() * 36) + 20;
      }
      return Math.floor(Math.random() * 20) + 5;
    };

    setSelectedScenario("");
    setFormData({
      lane_a: createLaneCount(),
      lane_b: createLaneCount(),
      lane_c: createLaneCount(),
      lane_d: createLaneCount(),
      time_of_day: randomHour,
      day_type: Math.random() > 0.75 ? "weekend" : "weekday"
    });
  };

  const applyScenario = (scenarioKey) => {
    setSelectedScenario(scenarioKey);
    setFormData(scenarioMap[scenarioKey].values);
  };

  return (
    <main className="dashboard">
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">AI Traffic Control</p>
          <h1>Smart Traffic Management Dashboard</h1>
          <p className="hero-copy">
            Simulate lane traffic, scale the full signal cycle, and distribute
            green time proportionally across all four lanes.
          </p>
        </div>
      </section>

      <section className="panel-grid">
        <form className="panel form-panel" onSubmit={handleSubmit}>
          <h2>Traffic Input</h2>
          <div className="simulation-tools">
            <div className="simulation-header">
              <div>
                <p className="card-label">Simulation</p>
                <strong>Demo Controls</strong>
              </div>
              <button
                className="secondary-button"
                type="button"
                onClick={generateFakeTraffic}
              >
                Generate Fake Traffic
              </button>
            </div>

            <div className="scenario-list">
              {Object.entries(scenarioMap).map(([key, scenario]) => (
                <button
                  key={key}
                  className={`scenario-chip ${selectedScenario === key ? "selected" : ""}`}
                  type="button"
                  onClick={() => applyScenario(key)}
                >
                  {scenario.label}
                </button>
              ))}
            </div>
          </div>

          <div className="field-grid">
            <label>
              Lane A
              <input
                name="lane_a"
                type="number"
                min="0"
                value={formData.lane_a}
                onChange={handleChange}
              />
            </label>
            <label>
              Lane B
              <input
                name="lane_b"
                type="number"
                min="0"
                value={formData.lane_b}
                onChange={handleChange}
              />
            </label>
            <label>
              Lane C
              <input
                name="lane_c"
                type="number"
                min="0"
                value={formData.lane_c}
                onChange={handleChange}
              />
            </label>
            <label>
              Lane D
              <input
                name="lane_d"
                type="number"
                min="0"
                value={formData.lane_d}
                onChange={handleChange}
              />
            </label>
            <label>
              Time of Day
              <input
                name="time_of_day"
                type="number"
                min="0"
                max="23"
                value={formData.time_of_day}
                onChange={handleChange}
              />
            </label>
            <label>
              Day Type
              <select name="day_type" value={formData.day_type} onChange={handleChange}>
                <option value="weekday">Weekday</option>
                <option value="weekend">Weekend</option>
                <option value="holiday">Holiday</option>
              </select>
            </label>
          </div>
          <button className="submit-button" type="submit" disabled={loading}>
            {loading ? "Predicting..." : "Run Prediction"}
          </button>
          {error ? <p className="error-text">{error}</p> : null}
        </form>

        <div className="panel result-panel">
          <div className="result-header">
            <h2>Signal Plan</h2>
            <div className="cycle-badge">
              <span className="card-label">Cycle Time</span>
              <strong>{result.cycle_time}s</strong>
            </div>
          </div>
          <div className="summary-row">
            <div className="summary-pill">
              <span>Total Vehicles</span>
              <strong>{result.total_vehicles}</strong>
            </div>
            <div className="summary-pill">
              <span>Total Green</span>
              <strong>{result.green_time}s</strong>
            </div>
            <div className="summary-pill">
              <span>Switch Time</span>
              <strong>{result.switching_time_total}s</strong>
            </div>
          </div>
          <div className="priority-strip">
            {result.priority_order.map((lane, index) => (
              <div
                className="priority-pill"
                key={lane}
                style={{ animationDelay: `${index * 120}ms` }}
              >
                <span>#{index + 1}</span>
                <strong>Lane {lane}</strong>
              </div>
            ))}
          </div>

          <div className="traffic-grid">
            {Object.keys(result.lane_inputs).map((lane) => (
              <TrafficLightCard
                key={lane}
                lane={lane}
                active={result.priority_order[0] === lane}
              >
                <LaneStatsCard
                  lane={lane}
                  vehicles={result.lane_inputs[lane]}
                  greenTime={result.predicted_green_times[lane]}
                  percentage={result.allocation_percentages[lane]}
                />
                <TimerDisplay seconds={result.signal_timings[lane]} />
              </TrafficLightCard>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default Dashboard;
