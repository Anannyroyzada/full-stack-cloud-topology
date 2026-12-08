package com.example.taskworker.model;

import java.time.Instant;
import java.util.UUID;

public record Job(
        String id,
        JobType type,
        String payload,
        int priority,
        int attempts,
        int maxAttempts,
        Instant createdAt,
        Instant scheduledAt,
        Instant startedAt,
        Instant completedAt,
        String error
) {
    public static Job create(JobType type, String payload, int priority) {
        Instant now = Instant.now();
        return new Job(
                UUID.randomUUID().toString(),
                type,
                payload,
                priority,
                0,
                3,
                now,
                now,
                null,
                null,
                null
        );
    }

    public Job withAttempt(int attempt) {
        return new Job(id, type, payload, priority, attempt, maxAttempts, createdAt, scheduledAt,
                startedAt, completedAt, error);
    }

    public Job withStartedAt(Instant startedAt) {
        return new Job(id, type, payload, priority, attempts, maxAttempts, createdAt, scheduledAt,
                startedAt, completedAt, error);
    }

    public Job withCompletedAt(Instant completedAt) {
        return new Job(id, type, payload, priority, attempts, maxAttempts, createdAt, scheduledAt,
                startedAt, completedAt, error);
    }

    public Job withError(String error) {
        return new Job(id, type, payload, priority, attempts, maxAttempts, createdAt, scheduledAt,
                startedAt, completedAt, error);
    }
}
