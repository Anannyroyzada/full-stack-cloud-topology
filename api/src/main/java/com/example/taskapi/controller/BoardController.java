package com.example.taskapi.controller;

import com.example.taskapi.model.dtos.BoardDto;
import com.example.taskapi.model.dtos.CreateBoardDto;
import com.example.taskapi.model.dtos.UpdateBoardDto;
import com.example.taskapi.service.BoardService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.UUID;

@RestController
@RequestMapping("/api/boards")
public class BoardController {

    private final BoardService boardService;

    public BoardController(BoardService boardService) {
        this.boardService = boardService;
    }

    @GetMapping
    public Flux<BoardDto> getAllBoards() {
        return boardService.findAll();
    }

    @GetMapping("/{id}")
    public Mono<BoardDto> getBoard(@PathVariable UUID id) {
        return boardService.findById(id);
    }

    @PostMapping
    public Mono<ResponseEntity<BoardDto>> createBoard(@Valid @RequestBody CreateBoardDto dto) {
        return boardService.create(dto)
                .map(board -> ResponseEntity.status(HttpStatus.CREATED).body(board));
    }

    @PatchMapping("/{id}")
    public Mono<BoardDto> updateBoard(@PathVariable UUID id, @Valid @RequestBody UpdateBoardDto dto) {
        return boardService.update(id, dto);
    }

    @DeleteMapping("/{id}")
    public Mono<ResponseEntity<Void>> deleteBoard(@PathVariable UUID id) {
        return boardService.delete(id)
                .thenReturn(ResponseEntity.noContent().build());
    }
}
