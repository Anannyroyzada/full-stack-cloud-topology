package com.example.taskworker.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

import java.time.Instant;
import java.util.UUID;

@Table("tasks")
public record Task(
        @Id UUID id,
        String title,
        String description,
        String status,
        String priority,
        UUID boardId,
        UUID assigneeId,
        Instant dueDate,
        Instant createdAt,
        Instant updatedAt,
        Instant completedAt,
        int position
) {
}
