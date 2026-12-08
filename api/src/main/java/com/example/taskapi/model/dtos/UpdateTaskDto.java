package com.example.taskapi.model.dtos;

import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public record UpdateTaskDto(
        @Size(max = 200) String title,
        @Size(max = 5000) String description,
        @Size(max = 20) String status,
        @Size(max = 20) String priority,
        UUID boardId,
        UUID assigneeId,
        Instant dueDate,
        Integer position
) {
}
