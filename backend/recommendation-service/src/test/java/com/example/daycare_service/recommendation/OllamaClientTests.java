package com.example.daycare_service.recommendation;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.io.IOException;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withException;

class OllamaClientTests {
    @Test
    void reportsOllamaAsUnavailableWhenTheRequestFails() throws IOException {
        RestClient.Builder builder = RestClient.builder().baseUrl("http://localhost:11434");
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        ObjectMapper objectMapper = new ObjectMapper();
        OllamaClient client = new OllamaClient(
                builder.build(),
                objectMapper,
                new PriorityWeightsParser(objectMapper),
                "qwen2.5:0.5b");
        server.expect(requestTo("http://localhost:11434/api/generate"))
                .andRespond(withException(new IOException("connection refused")));

        assertThatThrownBy(() -> client.suggestWeights("I want care close to home"))
                .isInstanceOf(OllamaUnavailableException.class)
                .hasMessageContaining("Ollama is unavailable");

        server.verify();
    }
}
