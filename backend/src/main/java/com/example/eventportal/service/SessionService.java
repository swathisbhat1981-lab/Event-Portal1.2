package com.example.eventportal.service;

import com.example.eventportal.entity.Event;
import com.example.eventportal.entity.Session;
import com.example.eventportal.entity.Speaker;
import com.example.eventportal.entity.Venue;
import com.example.eventportal.exception.ApiException;
import com.example.eventportal.repository.EventRepository;
import com.example.eventportal.repository.SessionRepository;
import com.example.eventportal.repository.SpeakerRepository;
import com.example.eventportal.repository.VenueRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class SessionService {

    private final SessionRepository sessions;
    private final EventRepository events;
    private final VenueRepository venues;
    private final SpeakerRepository speakers;

    public SessionService(SessionRepository sessions, EventRepository events,
                          VenueRepository venues, SpeakerRepository speakers) {
        this.sessions = sessions;
        this.events = events;
        this.venues = venues;
        this.speakers = speakers;
    }

    @Transactional(readOnly = true)
    public List<Session> findAll(Long eventId) {
        if (eventId != null) {
            return sessions.findByEvent_EventId(eventId);
        }
        return sessions.findAll(Sort.by(Sort.Direction.ASC, "startDateTime"));
    }

    @Transactional(readOnly = true)
    public Session findById(Long id) {
        return sessions.findById(id).orElseThrow(() -> ApiException.notFound("Session not found with id " + id));
    }

    public Session create(Session in) {
        in.setSessionId(null);
        resolveAndValidate(in, -1L);
        return sessions.save(in);
    }

    public Session update(Long id, Session in) {
        Session session = findById(id);
        resolveAndValidate(in, id);
        session.setEvent(in.getEvent());
        session.setVenue(in.getVenue());
        session.setSpeaker(in.getSpeaker());
        session.setSessionTitle(in.getSessionTitle());
        session.setStartDateTime(in.getStartDateTime());
        session.setEndDateTime(in.getEndDateTime());
        session.setSessionCapacity(in.getSessionCapacity());
        return sessions.save(session);
    }

    public void delete(Long id) {
        sessions.delete(findById(id));
    }

    /**
     * Looks up the event, venue and speaker by id and applies the scheduling rules:
     * valid time range, inside the event dates, within venue capacity,
     * and no venue or speaker overlap with another session.
     */
    private void resolveAndValidate(Session in, Long excludeId) {
        if (in.getEvent() == null || in.getEvent().getEventId() == null) {
            throw ApiException.badRequest("Event is required");
        }
        if (in.getVenue() == null || in.getVenue().getVenueId() == null) {
            throw ApiException.badRequest("Venue is required");
        }
        if (in.getSpeaker() == null || in.getSpeaker().getSpeakerId() == null) {
            throw ApiException.badRequest("Speaker is required");
        }

        Event event = events.findById(in.getEvent().getEventId())
                .orElseThrow(() -> ApiException.badRequest("Event does not exist"));
        Venue venue = venues.findById(in.getVenue().getVenueId())
                .orElseThrow(() -> ApiException.badRequest("Venue does not exist"));
        Speaker speaker = speakers.findById(in.getSpeaker().getSpeakerId())
                .orElseThrow(() -> ApiException.badRequest("Speaker does not exist"));
        in.setEvent(event);
        in.setVenue(venue);
        in.setSpeaker(speaker);

        if (!in.getEndDateTime().isAfter(in.getStartDateTime())) {
            throw ApiException.badRequest("End time must be after the start time");
        }

        LocalDate startDay = in.getStartDateTime().toLocalDate();
        LocalDate endDay = in.getEndDateTime().toLocalDate();
        if (startDay.isBefore(event.getStartDate()) || endDay.isAfter(event.getEndDate())) {
            throw ApiException.badRequest("Session must be within the event dates ("
                    + event.getStartDate() + " to " + event.getEndDate() + ")");
        }

        if (in.getSessionCapacity() > venue.getCapacity()) {
            throw ApiException.conflict("Session capacity (" + in.getSessionCapacity()
                    + ") exceeds the venue capacity (" + venue.getCapacity() + ")");
        }

        if (sessions.countVenueOverlaps(venue.getVenueId(), in.getStartDateTime(), in.getEndDateTime(), excludeId) > 0) {
            throw ApiException.conflict("Venue clash: " + venue.getVenueName()
                    + " is already booked for an overlapping time slot");
        }
        if (sessions.countSpeakerOverlaps(speaker.getSpeakerId(), in.getStartDateTime(), in.getEndDateTime(), excludeId) > 0) {
            throw ApiException.conflict("Speaker clash: " + speaker.getSpeakerName()
                    + " is already assigned to an overlapping session");
        }
    }
}
