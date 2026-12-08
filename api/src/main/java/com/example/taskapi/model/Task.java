package com.example.taskapi.model;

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
    public static Task create(String title, String description, TaskStatus status, TaskPriority priority,
                              UUID boardId, UUID assigneeId, Instant dueDate, int position) {
        Instant now = Instant.now();
        return new Task(
                UUID.randomUUID(),
                title,
                description,
                status.name(),
                priority.name(),
                boardId,
                assigneeId,
                dueDate,
                now,
                now,
                status == TaskStatus.DONE ? now : null,
                position
        );
    }

    public Task withTitle(String title) {
        return copy(title, description, status, priority, boardId, assigneeId, dueDate, completedAt, position);
    }

    public Task withDescription(String description) {
        return copy(title, description, status, priority, boardId, assigneeId, dueDate, completedAt, position);
    }

    public Task withStatus(TaskStatus status) {
        Instant completed = status == TaskStatus.DONE
                ? (completedAt != null ? completedAt : Instant.now())
                : null;
        return copy(title, description, status.name(), priority, boardId, assigneeId, dueDate, completed, position);
    }

    public Task withPriority(TaskPriority priority) {
        return copy(title, description, status, priority.name(), boardId, assigneeId, dueDate, completedAt, position);
    }

    public Task withBoardId(UUID boardId) {
        return copy(title, description, status, priority, boardId, assigneeId, dueDate, completedAt, position);
    }

    public Task withAssigneeId(UUID assigneeId) {
        return copy(title, description, status, priority, boardId, assigneeId, dueDate, completedAt, position);
    }

    public Task withDueDate(Instant dueDate) {
        return copy(title, description, status, priority, boardId, assigneeId, dueDate, completedAt, position);
    }

    public Task withPosition(int position) {
        return copy(title, description, status, priority, boardId, assigneeId, dueDate, completedAt, position);
    }

    private Task copy(String title, String description, String status, String priority, UUID boardId,
                      UUID assigneeId, Instant dueDate, Instant completedAt, int position) {
        return new Task(id, title, description, status, priority, boardId, assigneeId, dueDate,
                createdAt, Instant.now(), completedAt, position);
    }
}
