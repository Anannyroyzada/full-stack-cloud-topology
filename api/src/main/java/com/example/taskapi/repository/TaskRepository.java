package com.example.taskapi.repository;

import com.example.taskapi.model.Task;
import org.springframework.data.r2dbc.repository.Query;
import org.springframework.data.r2dbc.repository.R2dbcRepository;
import org.springframework.data.repository.query.Param;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.UUID;

public interface TaskRepository extends R2dbcRepository<Task, UUID> {

    @Query("""
            SELECT * FROM tasks
            WHERE (CAST(:boardId AS uuid) IS NULL OR board_id = CAST(:boardId AS uuid))
              AND (CAST(:status AS text) IS NULL OR status = CAST(:status AS text))
            ORDER BY position ASC, created_at ASC
            LIMIT :limit OFFSET :offset
            """)
    Flux<Task> search(@Param("boardId") UUID boardId,
                      @Param("status") String status,
                      @Param("limit") int limit,
                      @Param("offset") long offset);

    @Query("""
            SELECT COUNT(*) FROM tasks
            WHERE (CAST(:boardId AS uuid) IS NULL OR board_id = CAST(:boardId AS uuid))
              AND (CAST(:status AS text) IS NULL OR status = CAST(:status AS text))
            """)
    Mono<Long> countSearch(@Param("boardId") UUID boardId, @Param("status") String status);

    @Query("""
            SELECT COUNT(*) FROM tasks
            WHERE (CAST(:boardId AS uuid) IS NULL OR board_id = CAST(:boardId AS uuid))
            """)
    Mono<Long> countForBoard(@Param("boardId") UUID boardId);

    @Query("""
            SELECT COUNT(*) FROM tasks
            WHERE (CAST(:boardId AS uuid) IS NULL OR board_id = CAST(:boardId AS uuid))
              AND due_date IS NOT NULL
              AND due_date < :now
              AND status <> 'DONE'
            """)
    Mono<Long> countOverdue(@Param("boardId") UUID boardId, @Param("now") Instant now);

    @Query("""
            SELECT COALESCE(MAX(position), -1) FROM tasks
            WHERE board_id = :boardId AND status = :status
            """)
    Mono<Integer> findMaxPosition(@Param("boardId") UUID boardId, @Param("status") String status);
}
