package com.example.taskapi.model.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public record CreateTaskDto(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 5000) String description,
        @Size(max = 20) String status,
        @Size(max = 20) String priority,
        @NotNull UUID boardId,
        UUID assigneeId,
        Instant dueDate
) {
}
