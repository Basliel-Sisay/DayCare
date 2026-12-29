package com.example.daycare_service.recommendation;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.StringJoiner;

@Component
public class DaycareScorer {
    public List<RankedDaycare> rank(
            List<NearbyDaycare> daycares,
            double radiusKm,
            RecommendationRequest.Priorities priorities) {

        Integer lowestPrice = daycares.stream()
                .map(item -> item.daycare().monthlyPrice())
                .filter(price -> price != null)
                .min(Integer::compareTo)
                .orElse(null);
        Integer highestPrice = daycares.stream()
                .map(item -> item.daycare().monthlyPrice())
                .filter(price -> price != null)
                .max(Integer::compareTo)
                .orElse(null);

        return daycares.stream()
                .map(item -> score(item, radiusKm, priorities, lowestPrice, highestPrice))
                .sorted(Comparator
                        .comparing(RankedDaycare::scorePercent, Comparator.nullsLast(Comparator.reverseOrder()))
                        .thenComparing(RankedDaycare::distanceKm, Comparator.nullsLast(Comparator.naturalOrder())))
                .toList();
    }

    private RankedDaycare score(
            NearbyDaycare nearby,
            double radiusKm,
            RecommendationRequest.Priorities priorities,
            Integer lowestPrice,
            Integer highestPrice) {

        double weightedTotal = 0;
        int usedWeight = 0;
        List<String> usedFactors = new ArrayList<>();
        List<String> missingFactors = new ArrayList<>();

        FactorScore price = priceScore(nearby.daycare().monthlyPrice(), lowestPrice, highestPrice);
        FactorScore neatness = ratingScore(nearby.daycare().neatnessRating());
        FactorScore care = ratingScore(nearby.daycare().careRating());
        FactorScore distance = distanceScore(nearby.distanceKm(), radiusKm);

        weightedTotal += addFactor("price", priorities.price(), price, usedFactors, missingFactors);
        usedWeight += factorWeight(priorities.price(), price);
        weightedTotal += addFactor("neatness", priorities.neatness(), neatness, usedFactors, missingFactors);
        usedWeight += factorWeight(priorities.neatness(), neatness);
        weightedTotal += addFactor("care", priorities.care(), care, usedFactors, missingFactors);
        usedWeight += factorWeight(priorities.care(), care);
        weightedTotal += addFactor("distance", priorities.distance(), distance, usedFactors, missingFactors);
        usedWeight += factorWeight(priorities.distance(), distance);

        Double scorePercent = usedWeight == 0
                ? null
                : Math.round(weightedTotal / usedWeight * 1000.0) / 10.0;

        return new RankedDaycare(
                nearby.daycare(),
                nearby.distanceKm(),
                scorePercent,
                !missingFactors.isEmpty(),
                List.copyOf(missingFactors),
                reason(usedFactors, missingFactors));
    }

    private double addFactor(
            String name,
            int weight,
            FactorScore score,
            List<String> usedFactors,
            List<String> missingFactors) {
        if (weight == 0) return 0;
        if (score.value() == null) {
            addOnce(missingFactors, name);
            return 0;
        }
        addOnce(usedFactors, name);
        return score.value() * weight;
    }

    private int factorWeight(int weight, FactorScore score) {
        if (weight == 0 || score.value() == null) return 0;
        return weight;
    }

    private FactorScore priceScore(Integer price, Integer lowestPrice, Integer highestPrice) {
        if (price == null || lowestPrice == null || highestPrice == null) return new FactorScore(null);
        if (lowestPrice.equals(highestPrice)) return new FactorScore(1.0);
        return new FactorScore((highestPrice - price.doubleValue()) / (highestPrice - lowestPrice));
    }

    private FactorScore ratingScore(Double rating) {
        if (rating == null) return new FactorScore(null);
        return new FactorScore(Math.max(0, Math.min(5, rating)) / 5.0);
    }

    private FactorScore distanceScore(Double distanceKm, double radiusKm) {
        if (distanceKm == null) return new FactorScore(null);
        return new FactorScore(Math.max(0, Math.min(1, 1 - distanceKm / radiusKm)));
    }

    private void addOnce(List<String> values, String value) {
        if (!values.contains(value)) values.add(value);
    }

    private String reason(List<String> usedFactors, List<String> missingFactors) {
        if (usedFactors.isEmpty()) {
            return "Score is unknown because none of the selected priorities have available data.";
        }

        StringJoiner used = new StringJoiner(", ");
        usedFactors.forEach(used::add);
        String reason = "Ranked using " + used + ".";
        if (!missingFactors.isEmpty()) {
            StringJoiner missing = new StringJoiner(", ");
            missingFactors.forEach(missing::add);
            reason += " Score uses incomplete data. Unknown: " + missing + ".";
        }
        return reason;
    }

    private record FactorScore(Double value) { }
}
