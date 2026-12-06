package com.example.eventportal.service;

import com.example.eventportal.dto.EventSummary;
import com.example.eventportal.entity.Event;
import com.example.eventportal.entity.RegistrationStatus;
import com.example.eventportal.entity.Session;
import com.example.eventportal.exception.ApiException;
import com.example.eventportal.repository.EventRepository;
import com.example.eventportal.repository.RegistrationRepository;
import com.example.eventportal.repository.SessionRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class EventService {

    private final EventRepository events;
    private final SessionRepository sessions;
    private final RegistrationRepository registrations;

    public EventService(EventRepository events, SessionRepository sessions, RegistrationRepository registrations) {
        this.events = events;
        this.sessions = sessions;
        this.registrations = registrations;
    }

    @Transactional(readOnly = true)
    public List<Event> findAll() {
        return events.findAll(Sort.by(Sort.Direction.ASC, "startDate"));
    }

    @Transactional(readOnly = true)
    public Event findById(Long id) {
        return events.findById(id).orElseThrow(() -> ApiException.notFound("Event not found with id " + id));
    }

    public Event create(Event in) {
        in.setEventId(null);
        checkDates(in);
        if (events.existsByEventCode(in.getEventCode())) {
            throw ApiException.conflict("Event code already exists: " + in.getEventCode());
        }
        return events.save(in);
    }

    public Event update(Long id, Event in) {
        Event event = findById(id);
        checkDates(in);
        if (events.existsByEventCodeAndEventIdNot(in.getEventCode(), id)) {
            throw ApiException.conflict("Event code already exists: " + in.getEventCode());
        }
        // Business rule: existing sessions must still fall inside the new event dates.
        for (Session s : sessions.findByEvent_EventId(id)) {
            if (s.getStartDateTime().toLocalDate().isBefore(in.getStartDate())
                    || s.getEndDateTime().toLocalDate().isAfter(in.getEndDate())) {
                throw ApiException.conflict("Session '" + s.getSessionTitle()
                        + "' would fall outside the new event dates. Change that session first.");
            }
        }
        event.setEventCode(in.getEventCode());
        event.setEventName(in.getEventName());
        event.setEventType(in.getEventType());
        event.setStartDate(in.getStartDate());
        event.setEndDate(in.getEndDate());
        event.setDescription(in.getDescription());
        event.setEventStatus(in.getEventStatus());
        return events.save(event);
    }

    public void delete(Long id) {
        Event event = findById(id);
        if (sessions.countByEvent_EventId(id) > 0 || registrations.countByEvent_EventId(id) > 0) {
            throw ApiException.conflict("Event has sessions or registrations. Delete them first, or set the status to CANCELLED.");
        }
        events.delete(event);
    }

    @Transactional(readOnly = true)
    public EventSummary summary(Long id) {
        return summarize(findById(id));
    }

    /** Capacity policy: total capacity = sum of the capacities of the event's sessions. */
    @Transactional(readOnly = true)
    public EventSummary summarize(Event event) {
        Long id = event.getEventId();
        Long total = sessions.sumCapacityByEvent(id);
        long totalCapacity = total == null ? 0 : total;
        long active = registrations.countByEventAndStatusExcluding(id, RegistrationStatus.ACTIVE, -1L);
        return new EventSummary(id, event.getEventName(), sessions.countByEvent_EventId(id),
                totalCapacity, active, Math.max(0, totalCapacity - active));
    }

    private void checkDates(Event in) {
        if (in.getEndDate().isBefore(in.getStartDate())) {
            throw ApiException.badRequest("End date cannot be before the start date");
        }
    }
}
