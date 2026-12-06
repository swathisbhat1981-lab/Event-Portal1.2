package com.example.eventportal.repository;

import com.example.eventportal.entity.Session;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface SessionRepository extends JpaRepository<Session, Long> {

    List<Session> findByEvent_EventId(Long eventId);

    long countByEvent_EventId(Long eventId);

    long countByVenue_VenueId(Long venueId);

    long countBySpeaker_SpeakerId(Long speakerId);

    boolean existsByVenue_VenueIdAndSessionCapacityGreaterThan(Long venueId, Integer capacity);

    /** Number of other sessions in the same venue whose time range overlaps [start, end). */
    @Query("select count(s) from Session s where s.venue.venueId = :venueId "
            + "and s.startDateTime < :end and s.endDateTime > :start and s.sessionId <> :excludeId")
    long countVenueOverlaps(@Param("venueId") Long venueId,
                            @Param("start") LocalDateTime start,
                            @Param("end") LocalDateTime end,
                            @Param("excludeId") Long excludeId);

    /** Number of other sessions of the same speaker whose time range overlaps [start, end). */
    @Query("select count(s) from Session s where s.speaker.speakerId = :speakerId "
            + "and s.startDateTime < :end and s.endDateTime > :start and s.sessionId <> :excludeId")
    long countSpeakerOverlaps(@Param("speakerId") Long speakerId,
                              @Param("start") LocalDateTime start,
                              @Param("end") LocalDateTime end,
                              @Param("excludeId") Long excludeId);

    /** Aggregate capacity of all sessions of an event (null when the event has no sessions). */
    @Query("select sum(s.sessionCapacity) from Session s where s.event.eventId = :eventId")
    Long sumCapacityByEvent(@Param("eventId") Long eventId);
}
