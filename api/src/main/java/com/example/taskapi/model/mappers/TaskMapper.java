package com.example.taskapi.model.mappers;

import com.example.taskapi.model.Task;
import com.example.taskapi.model.dtos.TaskDto;
import org.springframework.stereotype.Component;

@Component
public class TaskMapper {

    public TaskDto toDto(Task task) {
        if (task == null) {
            return null;
        }
        return new TaskDto(
                task.id(),
                task.title(),
                task.description(),
                task.status(),
                task.priority(),
                task.boardId(),
                task.assigneeId(),
                task.dueDate(),
                task.createdAt(),
                task.updatedAt(),
                task.completedAt(),
                task.position()
        );
    }
}
