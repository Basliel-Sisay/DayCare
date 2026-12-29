package com.example.daycare_service.recommendation;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record DaycareSummary(
        Long id,
        String name,
        String address,
        Double latitude,
        Double longitude,
        Integer monthlyPrice,
        Double neatnessRating,
        Double careRating,
        boolean sample) {
}
