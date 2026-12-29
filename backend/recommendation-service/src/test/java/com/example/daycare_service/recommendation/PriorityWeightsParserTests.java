package com.example.daycare_service.recommendation;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PriorityWeightsParserTests {
    private final PriorityWeightsParser parser = new PriorityWeightsParser(new ObjectMapper());

    @Test
    void parsesValidPriorityWeights() {
        RecommendationRequest.Priorities priorities = parser.parse(
                "{\"price\":5,\"neatness\":2,\"care\":4,\"distance\":3}");

        assertThat(priorities).isEqualTo(new RecommendationRequest.Priorities(5, 2, 4, 3));
    }

    @Test
    void rejectsInvalidJson() {
        assertThatThrownBy(() -> parser.parse("not json"))
                .isInstanceOf(InvalidOllamaResponseException.class)
                .hasMessageContaining("invalid JSON");
    }

    @Test
    void rejectsWeightsOutsideZeroToFive() {
        assertThatThrownBy(() -> parser.parse(
                "{\"price\":6,\"neatness\":2,\"care\":4,\"distance\":3}"))
                .isInstanceOf(InvalidOllamaResponseException.class)
                .hasMessageContaining("outside 0 to 5");
    }
}
