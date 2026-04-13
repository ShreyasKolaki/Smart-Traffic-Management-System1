from fastapi import APIRouter

from app.models.schemas import PredictionRequest, PredictionResponse
from app.services.ml_service import predict_signal_plan


router = APIRouter(tags=["traffic"])


@router.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "healthy"}


@router.post("/predict", response_model=PredictionResponse)
def predict_traffic(payload: PredictionRequest) -> PredictionResponse:
    prediction_result = predict_signal_plan(payload)

    return PredictionResponse(
        lane_inputs=payload.to_lane_input_map(),
        predicted_green_times=prediction_result["predicted_green_times"],
        allocation_percentages=prediction_result["allocation_percentages"],
        total_vehicles=prediction_result["total_vehicles"],
        cycle_time=prediction_result["cycle_time"],
        green_time=prediction_result["green_time"],
        switching_time_total=prediction_result["switching_time_total"],
        priority_order=prediction_result["priority_order"],
        signal_timings=prediction_result["signal_timings"],
    )
