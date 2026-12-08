package com.example.taskworker.service;

import com.example.taskworker.model.Job;
import com.example.taskworker.model.JobType;
import com.example.taskworker.repository.TaskRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.time.Duration;
import java.time.temporal.ChronoUnit;

@Service
public class JobProcessor {

    private static final Logger log = LoggerFactory.getLogger(JobProcessor.class);
    private static final int MAX_JOBS_PER_TICK = 20;

    private final JobQueueService jobQueueService;
    private final NotificationService notificationService;
    private final TaskRepository taskRepository;
    private final ObjectMapper objectMapper;

    public JobProcessor(JobQueueService jobQueueService, NotificationService notificationService,
                        TaskRepository taskRepository, ObjectMapper objectMapper) {
        this.jobQueueService = jobQueueService;
        this.notificationService = notificationService;
        this.taskRepository = taskRepository;
        this.objectMapper = objectMapper;
    }

    @Scheduled(fixedRate = 5_000)
    public void processJobs() {
        Flux.range(0, MAX_JOBS_PER_TICK)
                .concatMap(ignored -> jobQueueService.dequeue().flatMap(this::processJob))
                .then()
                .subscribe(
                        ignored -> {},
                        error -> log.error("Error processing jobs", error)
                );
    }

    private Mono<Void> processJob(Job job) {
        log.info("Processing job {} of type {}", job.id(), job.type());
        Job startedJob = job.withStartedAt(Instant.now());

        Mono<Void> result = switch (job.type()) {
            case SEND_DUE_DATE_REMINDER -> processDueDateReminder(startedJob);
            case DAILY_STATS_AGGREGATION -> processDailyStats(startedJob);
            case CLEANUP_COMPLETED_TASKS -> processCleanup(startedJob);
            case SYNC_EXTERNAL_INTEGRATION -> processSyncIntegration(startedJob);
            default -> Mono.empty();
        };

        return result
                .then(jobQueueService.complete(startedJob.withCompletedAt(Instant.now())))
                .onErrorResume(error -> {
                    log.error("Job {} failed: {}", job.id(), error.getMessage(), error);
                    Job failedJob = startedJob.withError(error.getMessage());
                    return jobQueueService.requeue(failedJob);
                });
    }

    private Mono<Void> processDueDateReminder(Job job) {
        try {
            JsonNode payload = objectMapper.readTree(job.payload());
            String taskId = text(payload, "taskId");
            String title = text(payload, "title");
            String assigneeId = text(payload, "assigneeId");
            String dueDate = text(payload, "dueDate");
            String assigneeEmail = assigneeId.isBlank() || "null".equals(assigneeId)
                    ? "unassigned@example.com"
                    : assigneeId + "@example.com";

            return notificationService.sendDueDateReminder(taskId, title, assigneeEmail, dueDate);
        } catch (Exception error) {
            return Mono.error(new IllegalStateException("Failed to process due date reminder", error));
        }
    }

    private Mono<Void> processDailyStats(Job job) {
        log.info("Processing daily stats aggregation for {}", job.payload());
        return Mono.empty();
    }

    private Mono<Void> processCleanup(Job job) {
        log.info("Processing cleanup for {}", job.payload());
        return Mono.empty();
    }

    private Mono<Void> processSyncIntegration(Job job) {
        log.info("Processing external sync for {}", job.payload());
        return Mono.empty();
    }

    private String text(JsonNode payload, String field) {
        JsonNode node = payload.get(field);
        return node == null || node.isNull() ? "" : node.asText();
    }
}