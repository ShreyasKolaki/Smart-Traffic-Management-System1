from __future__ import annotations

import csv
import random
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT_DIR / "data"
DATASET_PATH = DATA_DIR / "traffic_samples.csv"
ROW_COUNT = 10000
SEED = 42

if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from app.services.decision_engine import calculate_signal_plan


DAY_TYPE_MAP = {
    0: "weekday",
    1: "weekend",
    2: "holiday",
}


def main() -> None:
    random.seed(SEED)
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    with DATASET_PATH.open("w", newline="", encoding="utf-8") as csv_file:
        writer = csv.writer(csv_file)
        writer.writerow(
            [
                "lane_a",
                "lane_b",
                "lane_c",
                "lane_d",
                "time_of_day",
                "day_type",
                "total_vehicles",
                "cycle_time",
                "green_time",
                "switching_time_total",
                "green_time_a",
                "green_time_b",
                "green_time_c",
                "green_time_d",
            ]
        )

        for _ in range(ROW_COUNT):
            time_of_day = random.randint(0, 23)
            day_type = random.choices([0, 1, 2], weights=[0.68, 0.22, 0.10], k=1)[0]
            if 7 <= time_of_day <= 10 or 17 <= time_of_day <= 20:
                lane_counts = [
                    random.randint(22, 58),
                    random.randint(18, 52),
                    random.randint(14, 48),
                    random.randint(10, 42),
                ]
            elif 11 <= time_of_day <= 16:
                lane_counts = [
                    random.randint(10, 38),
                    random.randint(8, 34),
                    random.randint(6, 30),
                    random.randint(4, 28),
                ]
            else:
                lane_counts = [
                    random.randint(0, 14),
                    random.randint(0, 12),
                    random.randint(0, 10),
                    random.randint(0, 8),
                ]

            if random.random() < 0.08:
                dominant_lane = random.randint(0, 3)
                lane_counts[dominant_lane] += random.randint(8, 28)

            lane_inputs = {
                "A": lane_counts[0],
                "B": lane_counts[1],
                "C": lane_counts[2],
                "D": lane_counts[3],
            }
            plan = calculate_signal_plan(
                lane_inputs=lane_inputs,
                time_of_day=time_of_day,
                day_type=DAY_TYPE_MAP[day_type],
            )
            writer.writerow(
                [
                    *lane_counts,
                    time_of_day,
                    day_type,
                    plan["total_vehicles"],
                    plan["cycle_time"],
                    plan["green_time"],
                    plan["switching_time_total"],
                    plan["predicted_green_times"]["A"],
                    plan["predicted_green_times"]["B"],
                    plan["predicted_green_times"]["C"],
                    plan["predicted_green_times"]["D"],
                ]
            )

    print(f"Dataset saved to: {DATASET_PATH}")
    print(f"Rows written: {ROW_COUNT}")


if __name__ == "__main__":
    main()
