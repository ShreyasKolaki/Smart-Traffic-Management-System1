# Backend

## Run

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API will start on `http://127.0.0.1:8000`.

## Endpoints

- `GET /`
- `GET /api/health`
- `POST /api/predict`

## Train The Model

Generate the sample dataset and train the RandomForest model in one command:

```bash
python scripts/run_training.py
```

This creates:

- `data/traffic_samples.csv`
- `app/trained_model/random_forest_model.pkl`

The current model predicts direct green times for the whole junction state using:

- lane counts for A, B, C, and D
- total vehicles across all lanes
- time of day
- day type

The dataset is generated from this dynamic timing policy:

- `total_vehicles = A + B + C + D`
- if `total_vehicles >= 120`, `cycle_time = 240`
- if `total_vehicles <= 40`, `cycle_time = 100`
- otherwise `cycle_time = 100 + ((total_vehicles - 40) / 80) * 140`
- `green_time = cycle_time - 30`
- each lane gets `(lane_count / total_vehicles) * green_time`
- each lane is forced to at least `15` seconds, then all lane times are rescaled so their sum stays equal to `green_time`

## Sample Request

```json
{
  "lane_a": 22,
  "lane_b": 14,
  "lane_c": 30,
  "lane_d": 8,
  "time_of_day": 18,
  "day_type": "weekday"
}
```
