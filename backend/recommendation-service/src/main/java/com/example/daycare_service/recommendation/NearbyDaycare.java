package com.example.daycare_service.recommendation;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record NearbyDaycare(DaycareSummary daycare, Double distanceKm) {
}
