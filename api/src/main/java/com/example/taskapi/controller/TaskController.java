package com.example.taskapi.controller;

import com.example.taskapi.model.dtos.CreateTaskDto;
import com.example.taskapi.model.dtos.TaskDto;
import com.example.taskapi.model.dtos.UpdateTaskDto;
import com.example.taskapi.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

import java.util.UUID;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public Mono<Page<TaskDto>> getAllTasks(
            @RequestParam(required = false) UUID boardId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 200);
        return taskService.findAll(boardId, status, PageRequest.of(safePage, safeSize));
    }

    @GetMapping("/stats")
    public Mono<TaskService.TaskStats> getTaskStats(@RequestParam(required = false) UUID boardId) {
        return taskService.getStats(boardId);
    }

    @GetMapping("/{id}")
    public Mono<TaskDto> getTask(@PathVariable UUID id) {
        return taskService.findById(id);
    }

    @PostMapping
    public Mono<ResponseEntity<TaskDto>> createTask(@Valid @RequestBody CreateTaskDto dto) {
        return taskService.create(dto)
                .map(task -> ResponseEntity.status(HttpStatus.CREATED).body(task));
    }

    @PatchMapping("/{id}")
    public Mono<TaskDto> updateTask(@PathVariable UUID id, @Valid @RequestBody UpdateTaskDto dto) {
        return taskService.update(id, dto);
    }

    @PatchMapping("/{id}/reorder")
    public Mono<TaskDto> reorderTask(
            @PathVariable UUID id,
            @RequestParam int position,
            @RequestParam(required = false) UUID boardId
    ) {
        return taskService.reorder(id, position, boardId);
    }

    @DeleteMapping("/{id}")
    public Mono<ResponseEntity<Void>> deleteTask(@PathVariable UUID id) {
        return taskService.delete(id)
                .thenReturn(ResponseEntity.noContent().build());
    }
}
