package com.example.taskapi.service;

import com.example.taskapi.model.Board;
import com.example.taskapi.model.dtos.BoardDto;
import com.example.taskapi.model.dtos.CreateBoardDto;
import com.example.taskapi.model.dtos.UpdateBoardDto;
import com.example.taskapi.model.mappers.BoardMapper;
import com.example.taskapi.repository.BoardQueryRepository;
import com.example.taskapi.repository.BoardRepository;
import org.springframework.data.r2dbc.core.R2dbcEntityTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.UUID;

@Service
@Transactional
public class BoardService {

    private final BoardRepository boardRepository;
    private final BoardQueryRepository boardQueryRepository;
    private final BoardMapper boardMapper;
    private final R2dbcEntityTemplate entityTemplate;

    public BoardService(BoardRepository boardRepository,
                        BoardQueryRepository boardQueryRepository,
                        BoardMapper boardMapper,
                        R2dbcEntityTemplate entityTemplate) {
        this.boardRepository = boardRepository;
        this.boardQueryRepository = boardQueryRepository;
        this.boardMapper = boardMapper;
        this.entityTemplate = entityTemplate;
    }

    public Flux<BoardDto> findAll() {
        return boardQueryRepository.findAll();
    }

    public Mono<BoardDto> findById(UUID id) {
        return boardQueryRepository.findById(id)
                .switchIfEmpty(Mono.error(new BoardNotFoundException(id)));
    }

    public Mono<BoardDto> create(CreateBoardDto dto) {
        Board board = Board.create(dto.name(), dto.description(), dto.color());
        return entityTemplate.insert(board)
                .map(saved -> boardMapper.toDto(saved, 0L));
    }

    public Mono<BoardDto> update(UUID id, UpdateBoardDto dto) {
        return boardRepository.findById(id)
                .switchIfEmpty(Mono.error(new BoardNotFoundException(id)))
                .map(board -> applyUpdate(board, dto))
                .flatMap(boardRepository::save)
                .flatMap(saved -> boardQueryRepository.findById(saved.id())
                        .defaultIfEmpty(boardMapper.toDto(saved, 0L)));
    }

    public Mono<Void> delete(UUID id) {
        return boardRepository.findById(id)
                .switchIfEmpty(Mono.error(new BoardNotFoundException(id)))
                .flatMap(boardRepository::delete);
    }

    private Board applyUpdate(Board board, UpdateBoardDto dto) {
        Board updated = board;
        if (dto.name() != null) {
            if (dto.name().isBlank()) {
                throw new IllegalArgumentException("Board name must not be blank");
            }
            updated = updated.withName(dto.name().trim());
        }
        if (dto.description() != null) {
            updated = updated.withDescription(dto.description());
        }
        if (dto.color() != null) {
            if (dto.color().isBlank()) {
                throw new IllegalArgumentException("Board color must not be blank");
            }
            updated = updated.withColor(dto.color());
        }
        return updated;
    }

    public static class BoardNotFoundException extends RuntimeException {
        public BoardNotFoundException(UUID id) {
            super("Board not found: " + id);
        }
    }
}
