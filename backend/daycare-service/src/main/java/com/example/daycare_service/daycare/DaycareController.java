package com.example.daycare_service.daycare;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Positive;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@Validated
@RequestMapping("/api/daycares")
public class DaycareController {
    private final DaycareService service;

    public DaycareController(DaycareService service) {
        this.service = service;
    }

    @GetMapping
    public List<Daycare> listDaycares() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public Daycare getDaycare(@PathVariable Long id) {
        try {
            return service.findById(id);
        } catch (DaycareNotFoundException exception) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, exception.getMessage());
        }
    }

    @GetMapping("/nearby")
    public List<DaycareService.NearbyDaycare> findNearby(
            @RequestParam @DecimalMin("-90.0") @DecimalMax("90.0") double latitude,
            @RequestParam @DecimalMin("-180.0") @DecimalMax("180.0") double longitude,
            @RequestParam @Positive double radiusKm) {
        return service.findNearby(latitude, longitude, radiusKm);
    }
}
