package com.example.daycare_service.recommendation;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RecommendationService {
    private final DaycareServiceClient daycareServiceClient;
    private final DaycareScorer scorer;

    public RecommendationService(DaycareServiceClient daycareServiceClient, DaycareScorer scorer) {
        this.daycareServiceClient = daycareServiceClient;
        this.scorer = scorer;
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
}
