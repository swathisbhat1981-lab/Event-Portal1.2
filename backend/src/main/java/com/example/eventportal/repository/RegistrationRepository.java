package com.example.eventportal.repository;

import com.example.eventportal.entity.Registration;
import com.example.eventportal.entity.RegistrationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RegistrationRepository extends JpaRepository<Registration, Long> {

    List<Registration> findByEvent_EventId(Long eventId);

    long countByEvent_EventId(Long eventId);

    long countByRegistrationStatus(RegistrationStatus status);

    /** Registrations with the given status for an event, ignoring one registration id (used when editing). */
    @Query("select count(r) from Registration r where r.event.eventId = :eventId "
            + "and r.registrationStatus = :status and r.registrationId <> :excludeId")
    long countByEventAndStatusExcluding(@Param("eventId") Long eventId,
                                        @Param("status") RegistrationStatus status,
                                        @Param("excludeId") Long excludeId);

    /** Same attendee email already registered (with the given status) for the event? */
    @Query("select count(r) from Registration r where r.event.eventId = :eventId "
            + "and lower(r.attendeeEmail) = lower(:email) "
            + "and r.registrationStatus = :status and r.registrationId <> :excludeId")
    long countDuplicates(@Param("eventId") Long eventId,
                         @Param("email") String email,
                         @Param("status") RegistrationStatus status,
                         @Param("excludeId") Long excludeId);
}
