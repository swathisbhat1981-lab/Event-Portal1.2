package com.example.eventportal.dto;

import java.util.List;

public record DashboardSummary(long venues,
                               long events,
                               long speakers,
                               long sessions,
                               long activeRegistrations,
                               long cancelledRegistrations,
                               List<UpcomingEvent> upcomingEvents) {
}
