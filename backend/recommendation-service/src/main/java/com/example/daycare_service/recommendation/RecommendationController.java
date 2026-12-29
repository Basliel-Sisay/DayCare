package com.example.daycare_service.recommendation;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {
    private final RecommendationService service;

    public RecommendationController(RecommendationService service) {
        this.service = service;
    }

    @PostMapping
    public RecommendationResponse recommend(@Valid @RequestBody RecommendationRequest request) {
        return service.recommend(request);
    }

    @PostMapping("/parse-priorities")
    public PrioritySuggestionResponse suggestPriorities(@Valid @RequestBody PriorityPromptRequest request) {
        return service.suggestPriorities(request.requestText());
    }

    @PostMapping("/explanations")
    public RecommendationExplanationResponse explain(@Valid @RequestBody RecommendationExplanationRequest request) {
        return service.explain(request);
    }

    @RestControllerAdvice
    static class RecommendationErrorHandler {
        @ExceptionHandler(DaycareServiceUnavailableException.class)
        ResponseEntity<ApiError> handleDaycareServiceUnavailable(DaycareServiceUnavailableException exception) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(new ApiError(exception.getMessage()));
        }

        @ExceptionHandler(OllamaUnavailableException.class)
        ResponseEntity<ApiError> handleOllamaUnavailable(OllamaUnavailableException exception) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(new ApiError(exception.getMessage()));
        }

        @ExceptionHandler(InvalidOllamaResponseException.class)
        ResponseEntity<ApiError> handleInvalidOllamaResponse(InvalidOllamaResponseException exception) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(new ApiError(exception.getMessage()));
        }
    }

    public record ApiError(String message) { }
}
