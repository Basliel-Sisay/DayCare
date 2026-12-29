package com.example.daycare_service.daycare;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Entity
public class Daycare {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String name;

    @NotBlank
    private String address;

    @NotNull
    @DecimalMin("-90.0")
    @DecimalMax("90.0")
    private Double latitude;

    @NotNull
    @DecimalMin("-180.0")
    @DecimalMax("180.0")
    private Double longitude;

    private Integer monthlyPrice;
    private Double neatnessRating;
    private Double careRating;
    private boolean sample;

    protected Daycare() { }

    public Daycare(String name, String address, double latitude, double longitude,
                   Integer monthlyPrice, Double neatnessRating, Double careRating, boolean sample) {
        this.name = name;
        this.address = address;
        this.latitude = latitude;
        this.longitude = longitude;
        this.monthlyPrice = monthlyPrice;
        this.neatnessRating = neatnessRating;
        this.careRating = careRating;
        this.sample = sample;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getAddress() { return address; }
    public Double getLatitude() { return latitude; }
    public Double getLongitude() { return longitude; }
    public Integer getMonthlyPrice() { return monthlyPrice; }
    public Double getNeatnessRating() { return neatnessRating; }
    public Double getCareRating() { return careRating; }
    public boolean isSample() { return sample; }
}
