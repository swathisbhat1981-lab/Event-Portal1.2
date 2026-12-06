package com.example.eventportal.service;

import com.example.eventportal.entity.Venue;
import com.example.eventportal.exception.ApiException;
import com.example.eventportal.repository.SessionRepository;
import com.example.eventportal.repository.VenueRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class VenueService {

    private final VenueRepository venues;
    private final SessionRepository sessions;

    public VenueService(VenueRepository venues, SessionRepository sessions) {
        this.venues = venues;
        this.sessions = sessions;
    }

    @Transactional(readOnly = true)
    public List<Venue> findAll() {
        return venues.findAll(Sort.by("venueName"));
    }

    @Transactional(readOnly = true)
    public Venue findById(Long id) {
        return venues.findById(id).orElseThrow(() -> ApiException.notFound("Venue not found with id " + id));
    }

    public Venue create(Venue in) {
        in.setVenueId(null);
        if (venues.existsByVenueCode(in.getVenueCode())) {
            throw ApiException.conflict("Venue code already exists: " + in.getVenueCode());
        }
        return venues.save(in);
    }

    public Venue update(Long id, Venue in) {
        Venue venue = findById(id);
        if (venues.existsByVenueCodeAndVenueIdNot(in.getVenueCode(), id)) {
            throw ApiException.conflict("Venue code already exists: " + in.getVenueCode());
        }
        if (sessions.existsByVenue_VenueIdAndSessionCapacityGreaterThan(id, in.getCapacity())) {
            throw ApiException.conflict("Capacity cannot be lower than the capacity of a session already scheduled at this venue");
        }
        venue.setVenueCode(in.getVenueCode());
        venue.setVenueName(in.getVenueName());
        venue.setAddress(in.getAddress());
        venue.setCity(in.getCity());
        venue.setCapacity(in.getCapacity());
        venue.setFacilities(in.getFacilities());
        return venues.save(venue);
    }

    public void delete(Long id) {
        Venue venue = findById(id);
        if (sessions.countByVenue_VenueId(id) > 0) {
            throw ApiException.conflict("Venue has scheduled sessions. Move or delete those sessions first.");
        }
        venues.delete(venue);
    }
}
