package com.example.taskapi.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

import java.time.Instant;
import java.util.UUID;

@Table("boards")
public record Board(
        @Id UUID id,
        String name,
        String description,
        String color,
        Instant createdAt,
        Instant updatedAt
) {
    public static final String DEFAULT_COLOR = "#0ea5e9";

    public static Board create(String name, String description, String color) {
        Instant now = Instant.now();
        return new Board(UUID.randomUUID(), name, description,
                color == null || color.isBlank() ? DEFAULT_COLOR : color, now, now);
    }

    public Board withName(String name) {
        return new Board(id, name, description, color, createdAt, Instant.now());
    }

    public Board withDescription(String description) {
        return new Board(id, name, description, color, createdAt, Instant.now());
    }

    public Board withColor(String color) {
        return new Board(id, name, description, color, createdAt, Instant.now());
    }
}
