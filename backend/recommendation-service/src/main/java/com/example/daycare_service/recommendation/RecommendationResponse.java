package com.example.daycare_service.recommendation;

import java.util.List;

public record RecommendationResponse(List<RankedDaycare> daycares, String message) {
}
