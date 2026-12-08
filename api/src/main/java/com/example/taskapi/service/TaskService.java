package com.example.taskapi.service;

import com.example.taskapi.model.Task;
import com.example.taskapi.model.TaskPriority;
import com.example.taskapi.model.TaskStatus;
import com.example.taskapi.model.dtos.CreateTaskDto;
import com.example.taskapi.model.dtos.TaskDto;
import com.example.taskapi.model.dtos.UpdateTaskDto;
import com.example.taskapi.model.mappers.TaskMapper;
import com.example.taskapi.repository.TaskRepository;
import com.example.taskapi.repository.TaskStatsQueryRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.r2dbc.core.R2dbcEntityTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class TaskService {

    private final TaskRepository taskRepository;
    private final TaskStatsQueryRepository taskStatsQueryRepository;
    private final TaskMapper taskMapper;
    private final BoardService boardService;
    private final R2dbcEntityTemplate entityTemplate;

    public TaskService(TaskRepository taskRepository,
                       TaskStatsQueryRepository taskStatsQueryRepository,
                       TaskMapper taskMapper,
                       BoardService boardService,
                       R2dbcEntityTemplate entityTemplate) {
        this.taskRepository = taskRepository;
        this.taskStatsQueryRepository = taskStatsQueryRepository;
        this.taskMapper = taskMapper;
        this.boardService = boardService;
        this.entityTemplate = entityTemplate;
    }

    public Mono<Page<TaskDto>> findAll(UUID boardId, String status, Pageable pageable) {
        String normalizedStatus = status == null || status.isBlank()
                ? null
                : TaskStatus.from(status).name();

        return taskRepository.search(boardId, normalizedStatus, pageable.getPageSize(), pageable.getOffset())
                .map(taskMapper::toDto)
                .collectList()
                .zipWith(taskRepository.countSearch(boardId, normalizedStatus))
                .map(tuple -> new PageImpl<>(tuple.getT1(), pageable, tuple.getT2()));
    }

    public Mono<TaskDto> findById(UUID id) {
        return taskRepository.findById(id)
                .map(taskMapper::toDto)
                .switchIfEmpty(Mono.error(new TaskNotFoundException(id)));
    }

    public Mono<TaskDto> create(CreateTaskDto dto) {
        TaskStatus status = dto.status() == null || dto.status().isBlank()
                ? TaskStatus.TODO
                : TaskStatus.from(dto.status());
        TaskPriority priority = dto.priority() == null || dto.priority().isBlank()
                ? TaskPriority.MEDIUM
                : TaskPriority.from(dto.priority());

        return boardService.findById(dto.boardId())
                .flatMap(board -> taskRepository.findMaxPosition(dto.boardId(), status.name())
                        .defaultIfEmpty(-1)
                        .map(maxPosition -> maxPosition + 1)
                        .flatMap(position -> {
                            Task task = Task.create(
                                    dto.title().trim(),
                                    dto.description(),
                                    status,
                                    priority,
                                    dto.boardId(),
                                    dto.assigneeId(),
                                    dto.dueDate(),
                                    position
                            );
                            return entityTemplate.insert(task);
                        }))
                .map(taskMapper::toDto);
    }

    public Mono<TaskDto> update(UUID id, UpdateTaskDto dto) {
        return taskRepository.findById(id)
                .switchIfEmpty(Mono.error(new TaskNotFoundException(id)))
                .flatMap(task -> {
                    Mono<Task> updated = dto.boardId() != null && !dto.boardId().equals(task.boardId())
                            ? boardService.findById(dto.boardId()).thenReturn(applyUpdate(task, dto))
                            : Mono.just(applyUpdate(task, dto));
                    return updated;
                })
                .flatMap(taskRepository::save)
                .map(taskMapper::toDto);
    }

    public Mono<TaskDto> reorder(UUID id, int position, UUID boardId) {
        if (position < 0) {
            return Mono.error(new IllegalArgumentException("Position must be zero or greater"));
        }
        return taskRepository.findById(id)
                .switchIfEmpty(Mono.error(new TaskNotFoundException(id)))
                .flatMap(task -> {
                    Task updated = task.withPosition(position);
                    if (boardId != null && !boardId.equals(task.boardId())) {
                        return boardService.findById(boardId)
                                .thenReturn(updated.withBoardId(boardId));
                    }
                    return Mono.just(updated);
                })
                .flatMap(taskRepository::save)
                .map(taskMapper::toDto);
    }

    public Mono<Void> delete(UUID id) {
        return taskRepository.findById(id)
                .switchIfEmpty(Mono.error(new TaskNotFoundException(id)))
                .flatMap(taskRepository::delete);
    }

    public Mono<TaskStats> getStats(UUID boardId) {
        Mono<Long> total = taskRepository.countForBoard(boardId);
        Mono<Long> overdue = taskRepository.countOverdue(boardId, Instant.now());

        return Mono.zip(
                        total,
                        overdue,
                        taskStatsQueryRepository.countByStatus(boardId).collectList(),
                        taskStatsQueryRepository.countByPriority(boardId).collectList())
                .map(tuple -> {
                    List<TaskStatsQueryRepository.CountRow> statusCounts = tuple.getT3();
                    Map<String, Long> byPriority = tuple.getT4().stream()
                            .collect(Collectors.toMap(
                                    TaskStatsQueryRepository.CountRow::key,
                                    TaskStatsQueryRepository.CountRow::count));

                    return new TaskStats(
                            tuple.getT1(),
                            countFor(statusCounts, TaskStatus.TODO),
                            countFor(statusCounts, TaskStatus.IN_PROGRESS),
                            countFor(statusCounts, TaskStatus.IN_REVIEW),
                            countFor(statusCounts, TaskStatus.DONE),
                            tuple.getT2(),
                            byPriority
                    );
                });
    }

    private Task applyUpdate(Task task, UpdateTaskDto dto) {
        Task updated = task;
        if (dto.title() != null) {
            if (dto.title().isBlank()) {
                throw new IllegalArgumentException("Task title must not be blank");
            }
            updated = updated.withTitle(dto.title().trim());
        }
        if (dto.description() != null) {
            updated = updated.withDescription(dto.description());
        }
        if (dto.status() != null) {
            updated = updated.withStatus(TaskStatus.from(dto.status()));
        }
        if (dto.priority() != null) {
            updated = updated.withPriority(TaskPriority.from(dto.priority()));
        }
        if (dto.assigneeId() != null) {
            updated = updated.withAssigneeId(dto.assigneeId());
        }
        if (dto.dueDate() != null) {
            updated = updated.withDueDate(dto.dueDate());
        }
        if (dto.position() != null) {
            if (dto.position() < 0) {
                throw new IllegalArgumentException("Position must be zero or greater");
            }
            updated = updated.withPosition(dto.position());
        }
        return updated;
    }

    private long countFor(List<TaskStatsQueryRepository.CountRow> counts, TaskStatus status) {
        return counts.stream()
                .filter(count -> status.name().equalsIgnoreCase(count.key()))
                .mapToLong(TaskStatsQueryRepository.CountRow::count)
                .sum();
    }

    public static class TaskNotFoundException extends RuntimeException {
        public TaskNotFoundException(UUID id) {
            super("Task not found: " + id);
        }
    }

    public record TaskStats(
            long total,
            long todo,
            long inProgress,
            long inReview,
            long done,
            long overdue,
            Map<String, Long> byPriority
    ) {
    }
}
