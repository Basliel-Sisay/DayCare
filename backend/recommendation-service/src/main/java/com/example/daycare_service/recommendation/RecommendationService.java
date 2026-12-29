package com.example.daycare_service.recommendation;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RecommendationService {
    private final DaycareServiceClient daycareServiceClient;
    private final DaycareScorer scorer;
    private final OllamaClient ollamaClient;

    public RecommendationService(
            DaycareServiceClient daycareServiceClient,
            DaycareScorer scorer,
            OllamaClient ollamaClient) {
        this.daycareServiceClient = daycareServiceClient;
        this.scorer = scorer;
        this.ollamaClient = ollamaClient;
    }

    public RecommendationResponse recommend(RecommendationRequest request) {
        if (request.priorities().allZero()) {
            return new RecommendationResponse(
                    List.of(),
                    "Set at least one priority to see ranked results.");
        }

        List<NearbyDaycare> nearby = daycareServiceClient.findNearby(
                request.latitude(), request.longitude(), request.radiusKm());
        return new RecommendationResponse(
                scorer.rank(nearby, request.radiusKm(), request.priorities()),
                null);
    }

    public PrioritySuggestionResponse suggestPriorities(String requestText) {
        return new PrioritySuggestionResponse(
                ollamaClient.suggestWeights(requestText),
                "Review or adjust the suggested priorities, then press Search.");
    }

    public RecommendationExplanationResponse explain(RecommendationExplanationRequest request) {
        return new RecommendationExplanationResponse(
                ollamaClient.explain(request.requestText(), request.daycares()));
    }
}
