package com.example.taskapi.model.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.UUID;

public record TaskDto(
    UUID id,
    @NotBlank @Size(max = 200) String title,
    @Size(max = 5000) String description,
    @NotBlank String status,
    @NotBlank String priority,
    UUID boardId,
    UUID assigneeId,
    Instant dueDate,
    Instant createdAt,
    Instant updatedAt,
    Instant completedAt,
    int position
) {}