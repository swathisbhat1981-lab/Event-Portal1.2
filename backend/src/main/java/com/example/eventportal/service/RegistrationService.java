package com.example.eventportal.service;

import com.example.eventportal.entity.Event;
import com.example.eventportal.entity.EventStatus;
import com.example.eventportal.entity.Registration;
import com.example.eventportal.entity.RegistrationStatus;
import com.example.eventportal.exception.ApiException;
import com.example.eventportal.repository.EventRepository;
import com.example.eventportal.repository.RegistrationRepository;
import com.example.eventportal.repository.SessionRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class RegistrationService {

    private final RegistrationRepository registrations;
    private final EventRepository events;
    private final SessionRepository sessions;

    public RegistrationService(RegistrationRepository registrations, EventRepository events,
                               SessionRepository sessions) {
        this.registrations = registrations;
        this.events = events;
        this.sessions = sessions;
    }

    @Transactional(readOnly = true)
    public List<Registration> findAll(Long eventId) {
        if (eventId != null) {
            return registrations.findByEvent_EventId(eventId);
        }
        return registrations.findAll(Sort.by(Sort.Direction.DESC, "registrationId"));
    }

    @Transactional(readOnly = true)
    public Registration findById(Long id) {
        return registrations.findById(id)
                .orElseThrow(() -> ApiException.notFound("Registration not found with id " + id));
    }

    public Registration create(Registration in) {
        in.setRegistrationId(null);
        prepare(in, -1L);
        return registrations.save(in);
    }

    public Registration update(Long id, Registration in) {
        Registration reg = findById(id);
        prepare(in, id);
        reg.setEvent(in.getEvent());
        reg.setAttendeeName(in.getAttendeeName());
        reg.setAttendeeEmail(in.getAttendeeEmail());
        reg.setPhone(in.getPhone());
        reg.setRegistrationDate(in.getRegistrationDate());
        reg.setRegistrationStatus(in.getRegistrationStatus());
        return registrations.save(reg);
    }

    /** Status-based cancellation: keeps the row but frees the seat. */
    public Registration cancel(Long id) {
        Registration reg = findById(id);
        reg.setRegistrationStatus(RegistrationStatus.CANCELLED);
        return registrations.save(reg);
    }

    public void delete(Long id) {
        registrations.delete(findById(id));
    }

    /** Resolves the event, fills defaults and enforces capacity rules for ACTIVE registrations. */
    private void prepare(Registration in, Long excludeId) {
        if (in.getEvent() == null || in.getEvent().getEventId() == null) {
            throw ApiException.badRequest("Event is required");
        }
        Event event = events.findById(in.getEvent().getEventId())
                .orElseThrow(() -> ApiException.badRequest("Event does not exist"));
        in.setEvent(event);

        if (in.getRegistrationDate() == null) {
            in.setRegistrationDate(LocalDate.now());
        }
        if (in.getRegistrationStatus() == null) {
            in.setRegistrationStatus(RegistrationStatus.ACTIVE);
        }

        if (in.getRegistrationStatus() == RegistrationStatus.ACTIVE) {
            if (event.getEventStatus() == EventStatus.CANCELLED || event.getEventStatus() == EventStatus.COMPLETED) {
                throw ApiException.conflict("Registration is closed: the event is " + event.getEventStatus());
            }
            if (registrations.countDuplicates(event.getEventId(), in.getAttendeeEmail(),
                    RegistrationStatus.ACTIVE, excludeId) > 0) {
                throw ApiException.conflict("This email is already registered for the event");
            }
            // Capacity policy: total capacity = sum of the capacities of the event's sessions.
            Long total = sessions.sumCapacityByEvent(event.getEventId());
            long totalCapacity = total == null ? 0 : total;
            if (totalCapacity == 0) {
                throw ApiException.conflict("This event has no sessions yet, so it has no capacity. Schedule a session first.");
            }
            long active = registrations.countByEventAndStatusExcluding(
                    event.getEventId(), RegistrationStatus.ACTIVE, excludeId);
            if (active >= totalCapacity) {
                throw ApiException.conflict("Event is full: " + active + " of " + totalCapacity + " seats are taken");
            }
        }
    }
}
