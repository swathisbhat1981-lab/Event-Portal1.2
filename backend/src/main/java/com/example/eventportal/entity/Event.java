package com.example.eventportal.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.*;

/** A conference, workshop or internal event. An event contains many sessions and many registrations. */
@Entity
@Table(name = "events", uniqueConstraints = {@UniqueConstraint(name = "uk_event_code", columnNames = "event_code")})
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "event_id")
    private Long eventId;

    @NotBlank(message = "Event code is required")
    @Size(max = 20, message = "Event code must be at most 20 characters")
    @Column(name = "event_code", nullable = false, length = 20)
    private String eventCode;

    @NotBlank(message = "Event name is required")
    @Size(max = 120, message = "Event name must be at most 120 characters")
    @Column(name = "event_name", nullable = false, length = 120)
    private String eventName;

    @NotBlank(message = "Event type is required")
    @Size(max = 40, message = "Event type must be at most 40 characters")
    @Column(name = "event_type", nullable = false, length = 40)
    private String eventType;

    @NotNull(message = "Start date is required")
    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @NotNull(message = "End date is required")
    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Size(max = 500, message = "Description must be at most 500 characters")
    @Column(name = "description", length = 500)
    private String description;

    @NotNull(message = "Event status is required")
    @Enumerated(EnumType.STRING)
    @Column(name = "event_status", nullable = false, length = 20)
    private EventStatus eventStatus;

    public Long getEventId() {
        return eventId;
    }

    public void setEventId(Long eventId) {
        this.eventId = eventId;
    }

    public String getEventCode() {
        return eventCode;
    }

    public void setEventCode(String eventCode) {
        this.eventCode = eventCode;
    }

    public String getEventName() {
        return eventName;
    }

    public void setEventName(String eventName) {
        this.eventName = eventName;
    }

    public String getEventType() {
        return eventType;
    }

    public void setEventType(String eventType) {
        this.eventType = eventType;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public EventStatus getEventStatus() {
        return eventStatus;
    }

    public void setEventStatus(EventStatus eventStatus) {
        this.eventStatus = eventStatus;
    }
}
