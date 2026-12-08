package com.example.taskapi.model;

import java.util.Arrays;

public enum TaskPriority {
    LOW,
    MEDIUM,
    HIGH,
    URGENT;

    public static TaskPriority from(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Task priority is required");
        }
        return Arrays.stream(values())
                .filter(priority -> priority.name().equalsIgnoreCase(value))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid task priority '" + value + "'. Allowed values: " + Arrays.toString(values())));
    }
}
