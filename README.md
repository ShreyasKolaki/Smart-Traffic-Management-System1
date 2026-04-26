# Smart Traffic Management System

An AI-assisted smart traffic signal management project that dynamically allocates green signal time based on lane-wise vehicle load without requiring IoT hardware.

This project was built as a hackathon-friendly prototype using:

- `FastAPI` for the backend API
- `React + Vite` for the frontend dashboard
- `RandomForestRegressor` for ML-based timing prediction
- a `rule-based timing engine` for explainable and realistic signal allocation

## One-Line Pitch

An AI-driven traffic signal system that intelligently prioritizes lanes and dynamically allocates signal time to reduce congestion without requiring expensive IoT infrastructure.

## Problem Statement

Traditional traffic lights often use fixed timers, which wastes time when one lane is empty and another is congested. This project solves that by adjusting the total signal cycle and lane-wise green times dynamically from traffic input data.

## Key Features

- Dynamic traffic signal timing
- Full-junction prediction for 4 lanes: `A`, `B`, `C`, and `D`
- Hybrid approach: `ML + rule-based logic`
- No IoT hardware required
- Simulation support with fake traffic generation
- Predefined traffic scenarios for demos
- Interactive dark-themed dashboard

## How It Works

1. The user enters vehicle counts for lanes `A`, `B`, `C`, and `D`, or uses the built-in simulation controls.
2. The backend calculates total traffic load.
3. A dynamic cycle time is computed based on total vehicles.
4. The trained model predicts lane-wise green time allocation.
5. A rule-based normalization step ensures minimum timing constraints and total cycle consistency.
6. The frontend displays:
   - total vehicles
   - cycle time
   - total green time
   - lane priority order
   - allocated green time for each lane

## Timing Logic

The signal timing follows this policy:

```python
total_vehicles = A + B + C + D

if total_vehicles >= 120:
    cycle_time = 240
elif total_vehicles <= 40:
    cycle_time = 100
else:
    cycle_time = 100 + ((total_vehicles - 40) / 80) * 140

green_time = cycle_time - 30
min_lane_time = 15
```

Then:

- each lane first gets a minimum guaranteed green time
- the remaining green time is distributed proportionally based on traffic demand
- final values are normalized so the total remains equal to the available green time

This avoids wasting time with fixed allocations like `140 / 100 / 70 / 40` when all lanes have low traffic.

## Tech Stack

### Backend

- `FastAPI`
- `scikit-learn`
- `joblib`
- `pydantic`

### Frontend

- `React`
- `Vite`
- plain `CSS`

## Project Structure

```text
Smart-Traffic-Management-System/
├─ backend/
│  ├─ app/
│  │  ├─ api/
│  │  ├─ core/
│  │  ├─ models/
│  │  ├─ services/
│  │  └─ trained_model/
│  ├─ data/
│  ├─ scripts/
│  ├─ requirements.txt
│  └─ README.md
├─ frontend/
│  ├─ src/
│  │  ├─ components/
│  │  ├─ pages/
│  │  └─ services/
│  ├─ package.json
│  └─ README.md
└─ README.md
```

## Dataset and Model

The project includes a generated dataset with `10,000` rows at:

- `backend/data/traffic_samples.csv`

The trained model is saved at:

- `backend/app/trained_model/random_forest_model.pkl`

The model is trained on:

- lane counts: `lane_a`, `lane_b`, `lane_c`, `lane_d`
- `total_vehicles`
- `time_of_day`
- `day_type`

And predicts:

- lane-wise green times for all four lanes

## Train the Model

To regenerate the dataset and retrain the model:

```bash
cd backend
python scripts/run_training.py
```

This command will:

- generate the sample dataset
- train the `RandomForestRegressor`
- save the trained `.pkl` model automatically

## Run the Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend runs on:

- `http://127.0.0.1:8000`

API endpoints:

- `GET /`
- `GET /api/health`
- `POST /api/predict`

## Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:

- `http://127.0.0.1:5173`

## Sample API Request

```json
{
  "lane_a": 20,
  "lane_b": 12,
  "lane_c": 28,
  "lane_d": 9,
  "time_of_day": 18,
  "day_type": "weekday"
}
```

## Sample Output

```json
{
  "total_vehicles": 69,
  "cycle_time": 150.75,
  "green_time": 120.75,
  "priority_order": ["C", "A", "B", "D"],
  "signal_timings": {
    "A": 31,
    "B": 28,
    "C": 35,
    "D": 26
  }
}
```

## Demo Flow

1. Open the dashboard.
2. Enter traffic data manually or use the scenario buttons.
3. Click `Run Prediction`.
4. View the updated cycle time, lane priority, and green durations.

## Future Improvements

- Real CCTV/video-based vehicle detection
- Emergency vehicle priority
- Historical traffic analytics
- Multi-junction optimization
- Deployment for smart city pilot simulations

## Why This Project Stands Out

- Cost-effective because it avoids extra IoT hardware
- Easy to explain to judges because the rule logic is transparent
- More realistic than fixed timer systems
- Good hackathon demo because it combines simulation, ML, and visualization

## Author

Built by `Shreyas Kolaki`
