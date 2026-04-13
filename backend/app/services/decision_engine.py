from __future__ import annotations


LANE_ORDER = ["A", "B", "C", "D"]
MIN_TOTAL_VEHICLES = 40
MAX_TOTAL_VEHICLES = 120
MIN_CYCLE_TIME = 100.0
MAX_CYCLE_TIME = 240.0
SWITCH_TIME = 30.0
MIN_LANE_TIME = 15.0


def calculate_cycle_time(total_vehicles: int) -> float:
    if total_vehicles >= MAX_TOTAL_VEHICLES:
        return MAX_CYCLE_TIME
    if total_vehicles <= MIN_TOTAL_VEHICLES:
        return MIN_CYCLE_TIME
    return MIN_CYCLE_TIME + ((total_vehicles - MIN_TOTAL_VEHICLES) / 80) * 140


def _round_plan(signal_timings: dict[str, float], green_time: float) -> dict[str, float]:
    rounded = {lane: round(value, 2) for lane, value in signal_timings.items()}
    difference = round(green_time - sum(rounded.values()), 2)
    if rounded and abs(difference) > 0:
        lead_lane = max(rounded, key=rounded.get)
        rounded[lead_lane] = round(rounded[lead_lane] + difference, 2)
    return rounded


def normalize_signal_timings(
    raw_timings: dict[str, float],
    green_time: float,
) -> dict[str, float]:
    if green_time <= 0:
        return {lane: 0.0 for lane in LANE_ORDER}

    baseline_total = MIN_LANE_TIME * len(LANE_ORDER)
    if green_time <= baseline_total:
        even_share = green_time / len(LANE_ORDER)
        return _round_plan({lane: even_share for lane in LANE_ORDER}, green_time)

    remaining_green = green_time - baseline_total
    positive_weights = {
        lane: max(float(raw_timings.get(lane, 0.0)), 0.0)
        for lane in LANE_ORDER
    }
    weight_total = sum(positive_weights.values())

    if weight_total <= 0:
        distributed = {
            lane: MIN_LANE_TIME + (remaining_green / len(LANE_ORDER))
            for lane in LANE_ORDER
        }
        return _round_plan(distributed, green_time)

    distributed = {
        lane: MIN_LANE_TIME + ((positive_weights[lane] / weight_total) * remaining_green)
        for lane in LANE_ORDER
    }
    return _round_plan(distributed, green_time)


def _allocation_percentages(signal_timings: dict[str, float], green_time: float) -> dict[str, float]:
    if green_time <= 0:
        return {lane: 0.0 for lane in LANE_ORDER}
    return {
        lane: round((signal_timings[lane] / green_time) * 100, 2)
        for lane in LANE_ORDER
    }


def calculate_signal_plan(
    lane_inputs: dict[str, int],
    time_of_day: int | None = None,
    day_type: str | None = None,
) -> dict[str, dict[str, float] | dict[str, int] | list[str] | float | int]:
    del time_of_day, day_type

    total_vehicles = sum(lane_inputs.values())
    cycle_time = round(calculate_cycle_time(total_vehicles), 2)
    green_time = round(cycle_time - SWITCH_TIME, 2)

    if total_vehicles <= 0:
        raw_timings = {lane: green_time / len(LANE_ORDER) for lane in LANE_ORDER}
    else:
        raw_timings = {
            lane: (lane_inputs[lane] / total_vehicles) * green_time
            for lane in LANE_ORDER
        }

    predicted_green_times = normalize_signal_timings(raw_timings, green_time)
    allocation_percentages = _allocation_percentages(predicted_green_times, green_time)
    signal_timings = {
        lane: int(round(predicted_green_times[lane]))
        for lane in LANE_ORDER
    }
    priority_order = [
        lane
        for lane, _ in sorted(
            predicted_green_times.items(),
            key=lambda item: (-item[1], item[0]),
        )
    ]

    return {
        "predicted_green_times": predicted_green_times,
        "allocation_percentages": allocation_percentages,
        "total_vehicles": total_vehicles,
        "cycle_time": cycle_time,
        "green_time": green_time,
        "switching_time_total": int(SWITCH_TIME),
        "priority_order": priority_order,
        "signal_timings": signal_timings,
    }


def finalize_predicted_signal_plan(
    lane_inputs: dict[str, int],
    predicted_green_times: dict[str, float],
) -> dict[str, dict[str, float] | dict[str, int] | list[str] | float | int]:
    total_vehicles = sum(lane_inputs.values())
    cycle_time = round(calculate_cycle_time(total_vehicles), 2)
    green_time = round(cycle_time - SWITCH_TIME, 2)
    normalized_green_times = normalize_signal_timings(predicted_green_times, green_time)
    allocation_percentages = _allocation_percentages(normalized_green_times, green_time)
    signal_timings = {
        lane: int(round(normalized_green_times[lane]))
        for lane in LANE_ORDER
    }
    priority_order = [
        lane
        for lane, _ in sorted(
            normalized_green_times.items(),
            key=lambda item: (-item[1], item[0]),
        )
    ]

    return {
        "predicted_green_times": normalized_green_times,
        "allocation_percentages": allocation_percentages,
        "total_vehicles": total_vehicles,
        "cycle_time": cycle_time,
        "green_time": green_time,
        "switching_time_total": int(SWITCH_TIME),
        "priority_order": priority_order,
        "signal_timings": signal_timings,
    }
