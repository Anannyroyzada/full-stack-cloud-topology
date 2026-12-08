package com.example.taskapi.repository;

import com.example.taskapi.model.Board;
import org.springframework.data.r2dbc.repository.R2dbcRepository;
import reactor.core.publisher.Flux;

import java.util.UUID;

public interface BoardRepository extends R2dbcRepository<Board, UUID> {

    Flux<Board> findAllByOrderByCreatedAtDesc();
}
