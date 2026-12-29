package com.example.daycare_service.recommendation;

public class DaycareServiceUnavailableException extends RuntimeException {
    public DaycareServiceUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
