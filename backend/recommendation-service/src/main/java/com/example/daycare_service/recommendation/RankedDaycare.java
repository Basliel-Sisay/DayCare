package com.example.daycare_service.recommendation;

import java.util.List;

public record RankedDaycare(
        DaycareSummary daycare,
        Double distanceKm,
        Double scorePercent,
        boolean incomplete,
        List<String> missingFactors,
        String reason) {
}
