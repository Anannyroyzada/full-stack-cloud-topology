package com.example.taskworker.repository;

import com.example.taskworker.model.Task;
import org.springframework.data.r2dbc.repository.Query;
import org.springframework.data.r2dbc.repository.R2dbcRepository;
import org.springframework.data.repository.query.Param;
import reactor.core.publisher.Flux;

import java.time.Instant;
import java.util.UUID;

public interface TaskRepository extends R2dbcRepository<Task, UUID> {

    @Query("""
            SELECT * FROM tasks
            WHERE due_date >= :windowStart
              AND due_date <= :windowEnd
              AND status <> 'DONE'
              AND assignee_id IS NOT NULL
            """)
    Flux<Task> findTasksDueSoon(@Param("windowStart") Instant windowStart,
                                @Param("windowEnd") Instant windowEnd);

    @Query("""
            SELECT * FROM tasks
            WHERE status = 'DONE'
              AND completed_at IS NOT NULL
              AND completed_at < :cutoff
            """)
    Flux<Task> findOldCompletedTasks(@Param("cutoff") Instant cutoff);
}
