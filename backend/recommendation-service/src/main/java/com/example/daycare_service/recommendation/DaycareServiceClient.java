package com.example.daycare_service.recommendation;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.List;

@Component
public class DaycareServiceClient {
    private final RestClient restClient;
    private final String daycareServiceUrl;

    public DaycareServiceClient(
            RestClient.Builder builder,
            @Value("${daycare.service.url}") String daycareServiceUrl) {
        this.daycareServiceUrl = daycareServiceUrl;
        this.restClient = builder.baseUrl(daycareServiceUrl).build();
    }

    public List<NearbyDaycare> findNearby(double latitude, double longitude, double radiusKm) {
        try {
            List<NearbyDaycare> results = restClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/api/daycares/nearby")
                            .queryParam("latitude", latitude)
                            .queryParam("longitude", longitude)
                            .queryParam("radiusKm", radiusKm)
                            .build())
                    .retrieve()
                    .body(new ParameterizedTypeReference<List<NearbyDaycare>>() { });
            return results == null ? List.of() : results;
        } catch (RestClientException exception) {
            throw new DaycareServiceUnavailableException(
                    "Daycare service at " + daycareServiceUrl + " is unavailable. Start daycare-service on port 8081 and try again.",
                    exception);
        }
    }
}
