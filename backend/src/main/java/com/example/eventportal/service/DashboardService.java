package com.example.eventportal.service;

import com.example.eventportal.dto.DashboardSummary;
import com.example.eventportal.dto.EventSummary;
import com.example.eventportal.dto.UpcomingEvent;
import com.example.eventportal.entity.Event;
import com.example.eventportal.entity.RegistrationStatus;
import com.example.eventportal.repository.EventRepository;
import com.example.eventportal.repository.RegistrationRepository;
import com.example.eventportal.repository.SessionRepository;
import com.example.eventportal.repository.SpeakerRepository;
import com.example.eventportal.repository.VenueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final VenueRepository venues;
    private final EventRepository events;
    private final SpeakerRepository speakers;
    private final SessionRepository sessions;
    private final RegistrationRepository registrations;
    private final EventService eventService;

    public DashboardService(VenueRepository venues, EventRepository events, SpeakerRepository speakers,
                            SessionRepository sessions, RegistrationRepository registrations,
                            EventService eventService) {
        this.venues = venues;
        this.events = events;
        this.speakers = speakers;
        this.sessions = sessions;
        this.registrations = registrations;
        this.eventService = eventService;
    }

    public DashboardSummary summary() {
        List<UpcomingEvent> upcoming = new ArrayList<>();
        for (Event e : events.findByEndDateGreaterThanEqualOrderByStartDateAsc(LocalDate.now())) {
            if (upcoming.size() == 5) {
                break;
            }
            EventSummary s = eventService.summarize(e);
            upcoming.add(new UpcomingEvent(e.getEventId(), e.getEventName(), e.getEventType(),
                    e.getStartDate(), e.getEndDate(), e.getEventStatus(),
                    s.totalCapacity(), s.activeRegistrations()));
        }
        return new DashboardSummary(
                venues.count(), events.count(), speakers.count(), sessions.count(),
                registrations.countByRegistrationStatus(RegistrationStatus.ACTIVE),
                registrations.countByRegistrationStatus(RegistrationStatus.CANCELLED),
                upcoming);
    }
}
