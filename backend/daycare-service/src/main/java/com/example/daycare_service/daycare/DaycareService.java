package com.example.daycare_service.daycare;

import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
public class DaycareService {
    private static final double EARTH_RADIUS_KM = 6371.0;
    private final DaycareRepository repository;

    public DaycareService(DaycareRepository repository) {
        this.repository = repository;
    }

    public List<Daycare> findAll() {
        return repository.findAll();
    }

    public Daycare findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new DaycareNotFoundException(id));
    }

    public List<NearbyDaycare> findNearby(double latitude, double longitude, double radiusKm) {
        return repository.findAll().stream()
                .map(daycare -> new NearbyDaycare(daycare,
                        distanceKm(latitude, longitude, daycare.getLatitude(), daycare.getLongitude())))
                .filter(result -> result.distanceKm() <= radiusKm)
                .sorted(Comparator.comparingDouble(NearbyDaycare::distanceKm))
                .toList();
    }

    private double distanceKm(double lat1, double lon1, double lat2, double lon2) {
        double latDifference = Math.toRadians(lat2 - lat1);
        double lonDifference = Math.toRadians(lon2 - lon1);
        double a = Math.pow(Math.sin(latDifference / 2), 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.pow(Math.sin(lonDifference / 2), 2);
        return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    public record NearbyDaycare(Daycare daycare, double distanceKm) { }
}
