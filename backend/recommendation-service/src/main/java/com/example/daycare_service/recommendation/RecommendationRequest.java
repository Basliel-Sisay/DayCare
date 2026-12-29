package com.example.daycare_service.recommendation;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record RecommendationRequest(
        @NotNull @DecimalMin("-90.0") @DecimalMax("90.0") Double latitude,
        @NotNull @DecimalMin("-180.0") @DecimalMax("180.0") Double longitude,
        @NotNull @Positive Double radiusKm,
        @NotNull @Valid Priorities priorities) {

    public record Priorities(
            @NotNull @Min(0) @Max(5) Integer price,
            @NotNull @Min(0) @Max(5) Integer neatness,
            @NotNull @Min(0) @Max(5) Integer care,
            @NotNull @Min(0) @Max(5) Integer distance) {

        public boolean allZero() {
            return price == 0 && neatness == 0 && care == 0 && distance == 0;
        }
    }
}
