package com.abhishekgupta.portfolio.controller;

import com.abhishekgupta.portfolio.dto.ContactRequest;
import com.abhishekgupta.portfolio.dto.VisitRequest;
import com.abhishekgupta.portfolio.model.ContactMessage;
import com.abhishekgupta.portfolio.model.Project;
import com.abhishekgupta.portfolio.service.PortfolioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class PublicController {

    private final PortfolioService portfolioService;

    public PublicController(PortfolioService portfolioService) {
        this.portfolioService = portfolioService;
    }

    @GetMapping("/health")
    public Map<String, String> health() { return Map.of("status", "UP"); }

    @GetMapping("/projects")
    public List<Project> getProjects() { return portfolioService.getVisibleProjects(); }

    @PostMapping("/contact")
    public ResponseEntity<Map<String, String>> submitContact(@Valid @RequestBody ContactRequest request) {
        ContactMessage saved = portfolioService.submitContact(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
            "message", "Message received successfully",
            "referenceId", saved.getReferenceId()
        ));
    }

    @PostMapping("/analytics/visit")
    public ResponseEntity<Void> recordVisit(@Valid @RequestBody VisitRequest request) {
        portfolioService.recordVisit(request);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }

    @GetMapping("/analytics/stats")
    public Map<String, Object> getStats() { return portfolioService.getPublicStats(); }
}
