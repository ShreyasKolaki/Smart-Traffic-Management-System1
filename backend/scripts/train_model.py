from __future__ import annotations

import csv
from pathlib import Path

import joblib
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split


ROOT_DIR = Path(__file__).resolve().parents[1]
DATASET_PATH = ROOT_DIR / "data" / "traffic_samples.csv"
MODEL_DIR = ROOT_DIR / "app" / "trained_model"
MODEL_PATH = MODEL_DIR / "random_forest_model.pkl"


def load_dataset() -> tuple[list[list[float]], list[list[float]]]:
    if not DATASET_PATH.exists():
        raise FileNotFoundError(
            f"Dataset not found at {DATASET_PATH}. Run scripts/generate_dataset.py first."
        )

    features: list[list[float]] = []
    targets: list[list[float]] = []

    with DATASET_PATH.open("r", newline="", encoding="utf-8") as csv_file:
        reader = csv.DictReader(csv_file)
        for row in reader:
            features.append(
                [
                    float(row["lane_a"]),
                    float(row["lane_b"]),
                    float(row["lane_c"]),
                    float(row["lane_d"]),
                    float(row["total_vehicles"]),
                    float(row["time_of_day"]),
                    float(row["day_type"]),
                ]
            )
            targets.append(
                [
                    float(row["green_time_a"]),
                    float(row["green_time_b"]),
                    float(row["green_time_c"]),
                    float(row["green_time_d"]),
                ]
            )

    return features, targets


def main() -> None:
    features, targets = load_dataset()

    x_train, x_test, y_train, y_test = train_test_split(
        features,
        targets,
        test_size=0.2,
        random_state=42,
    )

    model = RandomForestRegressor(
        n_estimators=250,
        max_depth=12,
        random_state=42,
        n_jobs=1,
    )
    model.fit(x_train, y_train)

    predictions = model.predict(x_test)
    mae = mean_absolute_error(y_test, predictions)
    r2 = r2_score(y_test, predictions)

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, MODEL_PATH)

    print(f"Model saved to: {MODEL_PATH}")
    print(f"Mean Absolute Error: {mae:.3f}")
    print(f"R2 Score: {r2:.3f}")


if __name__ == "__main__":
    main()
