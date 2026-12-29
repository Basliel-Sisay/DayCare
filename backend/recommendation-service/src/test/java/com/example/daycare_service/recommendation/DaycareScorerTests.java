package com.example.daycare_service.recommendation;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class DaycareScorerTests {
    private final DaycareScorer scorer = new DaycareScorer();

    @Test
    void lowerPriceAndShorterDistanceRankHigher() {
        List<RankedDaycare> results = scorer.rank(
                List.of(
                        daycare(1L, 3000, 4.0, 4.0, 0.0),
                        daycare(2L, 6000, 4.0, 4.0, 5.0)),
                10.0,
                priorities(5, 0, 0, 5));

        assertThat(results).extracting(RankedDaycare::scorePercent)
                .containsExactly(100.0, 25.0);
    }

    @Test
    void missingWeightedRatingIsOmittedFromDenominatorAndMarkedIncomplete() {
        List<RankedDaycare> results = scorer.rank(
                List.of(daycare(1L, 5000, null, 4.0, 0.0)),
                5.0,
                priorities(0, 5, 0, 5));

        assertThat(results.getFirst().scorePercent()).isEqualTo(100.0);
        assertThat(results.getFirst().incomplete()).isTrue();
        assertThat(results.getFirst().missingFactors()).containsExactly("neatness");
    }

    @Test
    void scoreIsUnknownWhenNoSelectedFactorHasData() {
        List<RankedDaycare> results = scorer.rank(
                List.of(daycare(1L, null, null, null, null)),
                5.0,
                priorities(5, 5, 0, 0));

        assertThat(results.getFirst().scorePercent()).isNull();
        assertThat(results.getFirst().incomplete()).isTrue();
        assertThat(results.getFirst().missingFactors()).containsExactly("price", "neatness");
    }

    private NearbyDaycare daycare(Long id, Integer price, Double neatness, Double care, Double distance) {
        return new NearbyDaycare(
                new DaycareSummary(id, "Daycare " + id, "Addis Ababa", 9.0, 38.7,
                        price, neatness, care, false),
                distance);
    }

    private RecommendationRequest.Priorities priorities(int price, int neatness, int care, int distance) {
        return new RecommendationRequest.Priorities(price, neatness, care, distance);
    }
}
