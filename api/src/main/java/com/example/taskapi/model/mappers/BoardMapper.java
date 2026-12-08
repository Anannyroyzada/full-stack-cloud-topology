package com.example.taskapi.model.mappers;

import com.example.taskapi.model.Board;
import com.example.taskapi.model.dtos.BoardDto;
import org.springframework.stereotype.Component;

@Component
public class BoardMapper {

    public BoardDto toDto(Board board) {
        return toDto(board, 0L);
    }

    public BoardDto toDto(Board board, long taskCount) {
        if (board == null) {
            return null;
        }
        return new BoardDto(
                board.id(),
                board.name(),
                board.description(),
                board.color(),
                board.createdAt(),
                board.updatedAt(),
                taskCount
        );
    }
}
