from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):
    lane_a: int = Field(..., ge=0, description="Vehicle count in lane A")
    lane_b: int = Field(..., ge=0, description="Vehicle count in lane B")
    lane_c: int = Field(..., ge=0, description="Vehicle count in lane C")
    lane_d: int = Field(..., ge=0, description="Vehicle count in lane D")
    time_of_day: int | None = Field(
        default=None, ge=0, le=23, description="Hour of day in 24-hour format"
    )
    day_type: str | None = Field(
        default=None, description="Optional day type such as weekday or weekend"
    )

    def to_lane_input_map(self) -> dict[str, int]:
        return {
            "A": self.lane_a,
            "B": self.lane_b,
            "C": self.lane_c,
            "D": self.lane_d,
        }


class PredictionResponse(BaseModel):
    lane_inputs: dict[str, int]
    predicted_green_times: dict[str, float]
    allocation_percentages: dict[str, float]
    total_vehicles: int
    cycle_time: float
    green_time: float
    switching_time_total: int
    priority_order: list[str]
    signal_timings: dict[str, int]
