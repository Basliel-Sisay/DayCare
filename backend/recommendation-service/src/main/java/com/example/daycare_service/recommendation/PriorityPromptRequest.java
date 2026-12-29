package com.example.daycare_service.recommendation;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PriorityPromptRequest(
        @NotBlank @Size(max = 500) String requestText) {
}
