package com.example.daycare_service.recommendation;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record RecommendationExplanationRequest(
        String requestText,
        @NotNull @Size(max = 10) List<RankedDaycare> daycares) {
}
