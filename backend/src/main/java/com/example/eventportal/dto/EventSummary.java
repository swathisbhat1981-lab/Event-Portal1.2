package com.example.eventportal.dto;

/** Capacity figures of one event. Capacity policy: total = sum of the capacities of its sessions. */
public record EventSummary(Long eventId,
                           String eventName,
                           long sessionCount,
                           long totalCapacity,
                           long activeRegistrations,
                           long availableSeats) {
}
