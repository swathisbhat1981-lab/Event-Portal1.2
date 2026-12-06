package com.example.eventportal.repository;

import com.example.eventportal.entity.Venue;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VenueRepository extends JpaRepository<Venue, Long> {

    boolean existsByVenueCode(String venueCode);

    boolean existsByVenueCodeAndVenueIdNot(String venueCode, Long venueId);
}
