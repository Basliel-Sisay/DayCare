package com.example.daycare_service.recommendation;

public class InvalidOllamaResponseException extends RuntimeException {
    public InvalidOllamaResponseException(String message) {
        super(message);
    }

    public InvalidOllamaResponseException(String message, Throwable cause) {
        super(message, cause);
    }
}
