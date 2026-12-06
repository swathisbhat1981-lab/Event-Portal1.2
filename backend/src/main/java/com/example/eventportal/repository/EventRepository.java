package com.example.eventportal.repository;

import com.example.eventportal.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {

    boolean existsByEventCode(String eventCode);

    boolean existsByEventCodeAndEventIdNot(String eventCode, Long eventId);

    List<Event> findByEndDateGreaterThanEqualOrderByStartDateAsc(LocalDate date);
}
