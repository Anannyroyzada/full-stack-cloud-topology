package com.example.taskapi.model.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateBoardDto(
        @NotBlank @Size(max = 100) String name,
        @Size(max = 500) String description,
        @Size(max = 20) String color
) {
}
