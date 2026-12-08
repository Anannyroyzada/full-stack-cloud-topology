package com.example.taskapi.repository;

import com.example.taskapi.model.dtos.BoardDto;
import io.r2dbc.spi.Row;
import io.r2dbc.spi.RowMetadata;
import org.springframework.r2dbc.core.DatabaseClient;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.UUID;

/**
 * Explicit query component for board listings.
 * <p>
 * Interface-based projections are not reliably supported by Spring Data R2DBC
 * for ad-hoc queries, so the row is mapped by hand instead.
 */
@Repository
public class BoardQueryRepository {

    private static final String SELECT_WITH_TASK_COUNT = """
            SELECT b.id,
                   b.name,
                   b.description,
                   b.color,
                   b.created_at,
                   b.updated_at,
                   (SELECT COUNT(*) FROM tasks t WHERE t.board_id = b.id) AS task_count
            FROM boards b
            """;

    private final DatabaseClient databaseClient;

    public BoardQueryRepository(DatabaseClient databaseClient) {
        this.databaseClient = databaseClient;
    }

    public Flux<BoardDto> findAll() {
        return databaseClient.sql(SELECT_WITH_TASK_COUNT + " ORDER BY b.created_at DESC")
                .map(this::mapRow)
                .all();
    }

    public Mono<BoardDto> findById(UUID id) {
        return databaseClient.sql(SELECT_WITH_TASK_COUNT + " WHERE b.id = :id")
                .bind("id", id)
                .map(this::mapRow)
                .one();
    }

    private BoardDto mapRow(Row row, RowMetadata metadata) {
        Long taskCount = row.get("task_count", Long.class);
        Instant createdAt = row.get("created_at", Instant.class);
        Instant updatedAt = row.get("updated_at", Instant.class);
        return new BoardDto(
                row.get("id", UUID.class),
                row.get("name", String.class),
                row.get("description", String.class),
                row.get("color", String.class),
                createdAt,
                updatedAt,
                taskCount == null ? 0L : taskCount
        );
    }
}
