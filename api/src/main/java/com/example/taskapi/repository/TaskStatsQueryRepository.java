package com.example.taskapi.repository;

import org.springframework.r2dbc.core.DatabaseClient;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Flux;

import java.util.UUID;

/**
 * Aggregation queries used by the dashboard.
 */
@Repository
public class TaskStatsQueryRepository {

    private final DatabaseClient databaseClient;

    public TaskStatsQueryRepository(DatabaseClient databaseClient) {
        this.databaseClient = databaseClient;
    }

    public Flux<CountRow> countByStatus(UUID boardId) {
        return countByColumn("status", boardId);
    }

    public Flux<CountRow> countByPriority(UUID boardId) {
        return countByColumn("priority", boardId);
    }

    private Flux<CountRow> countByColumn(String column, UUID boardId) {
        String sql = "SELECT " + column + " AS key, COUNT(*) AS count FROM tasks"
                + (boardId == null ? "" : " WHERE board_id = :boardId")
                + " GROUP BY " + column;
        DatabaseClient.GenericExecuteSpec spec = databaseClient.sql(sql);
        if (boardId != null) {
            spec = spec.bind("boardId", boardId);
        }
        return spec.map((row, metadata) -> {
            Long count = row.get("count", Long.class);
            return new CountRow(row.get("key", String.class), count == null ? 0L : count);
        }).all();
    }

    public record CountRow(String key, long count) {
    }
}
