package com.example.daycare_service.daycare;

public class DaycareNotFoundException extends RuntimeException {
    public DaycareNotFoundException(Long id) {
        super("Daycare not found: " + id);
    }
}
