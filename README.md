# Smart Traffic Management System

Starter project for a hackathon-ready smart traffic management dashboard using:

- FastAPI for the backend
- React with Vite for the frontend
- A hybrid ML + rule-based traffic allocation flow

## Timing Logic

The system now uses a dynamic traffic cycle instead of fixed lane slots:

- `total_vehicles = A + B + C + D`
- if `total_vehicles >= 120`, `cycle_time = 240`
- if `total_vehicles <= 40`, `cycle_time = 100`
- otherwise `cycle_time = 100 + ((total_vehicles - 40) / 80) * 140`
- `green_time = cycle_time - 30`
- every lane gets at least `15` seconds
- the remaining green time is distributed proportionally based on lane demand

## Project Structure

- `backend/`: FastAPI API, ML service, and signal allocation engine
- `frontend/`: React dashboard for input and visualization

## Train The Model

```bash
cd backend
python scripts/run_training.py
```

This generates the dataset at `backend/data/traffic_samples.csv` and saves the trained model at `backend/app/trained_model/random_forest_model.pkl`.

The allocation logic is now proportional instead of fixed-rank based. The dataset and model follow a full-junction rule that scales cycle time with total demand and then splits the available green time across lanes by vehicle share, which reduces wasted time when all lanes have low traffic.

## Run Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Run Frontend

```bash
cd frontend
npm install
npm run dev
```

## Demo Flow

1. Enter vehicle counts for lanes A, B, C, and D.
2. Submit the form from the dashboard.
3. Backend predicts green times for all lanes together.
4. The API returns the scaled cycle time, lane priority order, and signal timings.
5. Frontend displays priority order and green durations.
