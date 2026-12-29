package com.example.daycare_service.recommendation;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;

@Component
public class PriorityWeightsParser {
    private final ObjectMapper objectMapper;

    public PriorityWeightsParser(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public RecommendationRequest.Priorities parse(String json) {
        JsonNode root;
        try {
            root = objectMapper.readTree(json);
        } catch (JsonProcessingException exception) {
            throw new InvalidOllamaResponseException("Ollama returned invalid JSON for priority weights.", exception);
        }

        if (root == null || !root.isObject()) {
            throw new InvalidOllamaResponseException("Ollama priority weights must be a JSON object.");
        }
        if (root.size() != 4) {
            throw new InvalidOllamaResponseException("Ollama must return only the four requested priority weights.");
        }

        return new RecommendationRequest.Priorities(
                readWeight(root, "price"),
                readWeight(root, "neatness"),
                readWeight(root, "care"),
                readWeight(root, "distance"));
    }

    private Integer readWeight(JsonNode root, String name) {
        JsonNode value = root.get(name);
        if (value == null || !value.isIntegralNumber() || !value.canConvertToInt()) {
            throw new InvalidOllamaResponseException("Ollama must return an integer weight for " + name + ".");
        }

        int weight = value.intValue();
        if (weight < 0 || weight > 5) {
            throw new InvalidOllamaResponseException("Ollama returned a weight outside 0 to 5 for " + name + ".");
        }
        return weight;
    }
}
