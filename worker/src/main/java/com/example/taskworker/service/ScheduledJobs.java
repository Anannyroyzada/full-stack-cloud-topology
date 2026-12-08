package com.example.taskworker.service;

import com.example.taskworker.model.Job;
import com.example.taskworker.model.JobType;
import com.example.taskworker.repository.TaskRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class ScheduledJobs {

    private static final Logger log = LoggerFactory.getLogger(ScheduledJobs.class);

    private final TaskRepository taskRepository;
    private final JobQueueService jobQueueService;
    private final NotificationService notificationService;

    public ScheduledJobs(TaskRepository taskRepository, JobQueueService jobQueueService,
                         NotificationService notificationService) {
        this.taskRepository = taskRepository;
        this.jobQueueService = jobQueueService;
        this.notificationService = notificationService;
    }

    @Scheduled(fixedRate = 60_000)
    public void checkDueTasks() {
        Instant now = Instant.now();
        Instant windowEnd = now.plus(1, ChronoUnit.HOURS);

        taskRepository.findTasksDueSoon(now, windowEnd)
                .flatMap(task -> {
                    Job job = Job.create(
                            JobType.SEND_DUE_DATE_REMINDER,
                            String.format(
                                    "{\"taskId\":\"%s\",\"title\":\"%s\",\"assigneeId\":\"%s\",\"dueDate\":\"%s\"}",
                                    task.id(), task.title(), task.assigneeId(), task.dueDate()),
                            10
                    );
                    String dedupeKey = "due:" + task.id() + ":" + task.dueDate();
                    return jobQueueService.enqueueOnce(job, dedupeKey, Duration.ofHours(24));
                })
                .subscribe(
                        enqueued -> {},
                        error -> log.error("Error scheduling due date reminders", error)
                );
    }

    @Scheduled(cron = "0 0 1 * * *")
    public void dailyStatsAggregation() {
        log.info("Running daily stats aggregation");
        Job job = Job.create(
                JobType.DAILY_STATS_AGGREGATION,
                String.format("{\"date\":\"%s\"}", Instant.now().truncatedTo(ChronoUnit.DAYS)),
                5
        );
        jobQueueService.enqueue(job)
                .subscribe(null, error -> log.error("Error enqueuing daily stats job", error));
    }

    @Scheduled(cron = "0 0 2 * * SUN")
    public void cleanupOldCompletedTasks() {
        log.info("Running weekly cleanup of old completed tasks");
        Instant cutoff = Instant.now().minus(30, ChronoUnit.DAYS);

        taskRepository.findOldCompletedTasks(cutoff)
                .count()
                .flatMap(count -> {
                    log.info("Found {} old completed tasks to clean up", count);
                    Job job = Job.create(
                            JobType.CLEANUP_COMPLETED_TASKS,
                            String.format("{\"cutoff\":\"%s\",\"count\":%d}", cutoff, count),
                            1
                    );
                    return jobQueueService.enqueue(job);
                })
                .subscribe(null, error -> log.error("Error scheduling cleanup job", error));
    }

    @Scheduled(fixedRate = 300_000)
    public void cleanupStuckJobs() {
        jobQueueService.schedulePeriodicCleanup()
                .subscribe(null, error -> log.error("Error cleaning up stuck jobs", error));
    }
}