package com.querybridge.answer_service.controller;


import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.querybridge.answer_service.dto.AnswerWithVotesDTO;
import com.querybridge.answer_service.dto.CreateAnswerRequest;
import com.querybridge.answer_service.dto.VoteResponse;
import com.querybridge.answer_service.entity.Answer;
import com.querybridge.answer_service.repository.AnswerRepository;
import com.querybridge.answer_service.service.AnswerService;

@RestController
@RequestMapping("/api/answers")
@CrossOrigin(origins = "http://localhost:5173")
public class AnswerController {

    private final AnswerService answerService;
    private final AnswerRepository answerRepository;

    public AnswerController(AnswerService answerService, AnswerRepository answerRepository) {
        this.answerService = answerService;
        this.answerRepository = answerRepository;
    }

    @PostMapping
    public ResponseEntity<Answer> create(@RequestBody CreateAnswerRequest request) {
        return ResponseEntity.ok(answerService.createAnswer(request));
    }

    @GetMapping("/query/{queryId}")
    public ResponseEntity<List<AnswerWithVotesDTO>> getByQuery(
            @PathVariable Long queryId,
            @RequestParam(required = false) String userEmail) {
        return ResponseEntity.ok(answerService.getAnswersWithVotes(queryId, userEmail));
    }
    
    @GetMapping("/count/{queryId}")
    public ResponseEntity<Long> getAnswerCount(@PathVariable Long queryId) {
        long count = answerRepository.findByQueryId(queryId).size();
        return ResponseEntity.ok(count);
    }
    
    @PostMapping("/{id}/vote")
    public ResponseEntity<VoteResponse> vote(
            @PathVariable Long id,
            @RequestParam String userEmail) {
        return ResponseEntity.ok(answerService.toggleVote(id, userEmail));
    }
    
    @DeleteMapping("/{id}/vote")
    public ResponseEntity<VoteResponse> unvote(
            @PathVariable Long id,
            @RequestParam String userEmail) {
        // Toggle vote works for both adding and removing
        return ResponseEntity.ok(answerService.toggleVote(id, userEmail));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAnswer(@PathVariable Long id) {
        answerService.deleteAnswer(id);
        return ResponseEntity.ok().build();
    }
}
