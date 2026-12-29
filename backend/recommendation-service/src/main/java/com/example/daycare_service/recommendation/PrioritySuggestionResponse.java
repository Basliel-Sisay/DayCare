package com.example.daycare_service.recommendation;

public record PrioritySuggestionResponse(
        RecommendationRequest.Priorities priorities,
        String message) {
}
