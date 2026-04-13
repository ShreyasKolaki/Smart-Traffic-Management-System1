from __future__ import annotations

from pathlib import Path

import joblib

from app.core.config import settings
from app.models.schemas import PredictionRequest
from app.services.decision_engine import calculate_signal_plan, finalize_predicted_signal_plan


_model = None


def _load_model():
    global _model
    if _model is not None:
        return _model

    model_path = Path(settings.model_path)
    if model_path.exists():
        _model = joblib.load(model_path)

    return _model


def _day_type_value(day_type: str | None) -> int:
    if not day_type:
        return 0
    normalized = day_type.strip().lower()
    mapping = {"weekday": 0, "weekend": 1, "holiday": 2}
    return mapping.get(normalized, 0)


def predict_signal_plan(
    payload: PredictionRequest,
) -> dict[str, dict[str, float] | dict[str, int] | list[str] | int]:
    model = _load_model()
    lane_inputs = payload.to_lane_input_map()
    total_vehicles = sum(lane_inputs.values())
    features = [[
        lane_inputs["A"],
        lane_inputs["B"],
        lane_inputs["C"],
        lane_inputs["D"],
        total_vehicles,
        payload.time_of_day or 0,
        _day_type_value(payload.day_type),
    ]]

    base_plan = calculate_signal_plan(
        lane_inputs=lane_inputs,
        time_of_day=payload.time_of_day,
        day_type=payload.day_type,
    )

    if model is None:
        return base_plan

    predictions = model.predict(features)[0]
    predicted_green_times = {
        lane_name: round(float(prediction), 2)
        for lane_name, prediction in zip(["A", "B", "C", "D"], predictions)
    }
    return finalize_predicted_signal_plan(lane_inputs, predicted_green_times)
