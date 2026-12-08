package com.example.taskapi.model.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public record BoardDto(
        UUID id,
        @NotBlank @Size(max = 100) String name,
        @Size(max = 500) String description,
        @NotBlank String color,
        Instant createdAt,
        Instant updatedAt,
        long taskCount
) {
}
