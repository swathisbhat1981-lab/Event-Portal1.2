package com.example.eventportal.dto;

import com.example.eventportal.entity.EventStatus;

import java.time.LocalDate;

public record UpcomingEvent(Long eventId,
                            String eventName,
                            String eventType,
                            LocalDate startDate,
                            LocalDate endDate,
                            EventStatus eventStatus,
                            long totalCapacity,
                            long activeRegistrations) {
}
