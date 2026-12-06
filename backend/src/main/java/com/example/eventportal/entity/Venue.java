package com.example.eventportal.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.*;

/** A place where sessions are held. One venue can host many sessions at different times. */
@Entity
@Table(name = "venues", uniqueConstraints = {@UniqueConstraint(name = "uk_venue_code", columnNames = "venue_code")})
public class Venue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "venue_id")
    private Long venueId;

    @NotBlank(message = "Venue code is required")
    @Size(max = 20, message = "Venue code must be at most 20 characters")
    @Column(name = "venue_code", nullable = false, length = 20)
    private String venueCode;

    @NotBlank(message = "Venue name is required")
    @Size(max = 100, message = "Venue name must be at most 100 characters")
    @Column(name = "venue_name", nullable = false, length = 100)
    private String venueName;

    @NotBlank(message = "Address is required")
    @Size(max = 255, message = "Address must be at most 255 characters")
    @Column(name = "address", nullable = false, length = 255)
    private String address;

    @NotBlank(message = "City is required")
    @Size(max = 60, message = "City must be at most 60 characters")
    @Column(name = "city", nullable = false, length = 60)
    private String city;

    @NotNull(message = "Capacity is required")
    @Min(value = 1, message = "Capacity must be at least 1")
    @Max(value = 100000, message = "Capacity must be at most 100000")
    @Column(name = "capacity", nullable = false)
    private Integer capacity;

    @Size(max = 255, message = "Facilities must be at most 255 characters")
    @Column(name = "facilities", length = 255)
    private String facilities;

    public Long getVenueId() {
        return venueId;
    }

    public void setVenueId(Long venueId) {
        this.venueId = venueId;
    }

    public String getVenueCode() {
        return venueCode;
    }

    public void setVenueCode(String venueCode) {
        this.venueCode = venueCode;
    }

    public String getVenueName() {
        return venueName;
    }

    public void setVenueName(String venueName) {
        this.venueName = venueName;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public String getFacilities() {
        return facilities;
    }

    public void setFacilities(String facilities) {
        this.facilities = facilities;
    }
}
