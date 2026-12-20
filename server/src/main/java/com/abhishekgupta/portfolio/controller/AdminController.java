package com.abhishekgupta.portfolio.controller;

import com.abhishekgupta.portfolio.model.ContactMessage;
import com.abhishekgupta.portfolio.model.Project;
import com.abhishekgupta.portfolio.service.PortfolioService;
import com.abhishekgupta.portfolio.dto.ProjectRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final PortfolioService portfolioService;

    public AdminController(PortfolioService portfolioService) {
        this.portfolioService = portfolioService;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() { return portfolioService.getAdminDashboard(); }

    @GetMapping("/messages")
    public List<ContactMessage> getMessages() { return portfolioService.getAllMessages(); }

    @PutMapping("/messages/{id}/read")
    public ResponseEntity<Void> markRead(@PathVariable String id) {
        portfolioService.markMessageRead(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/messages/{id}")
    public ResponseEntity<Void> deleteMessage(@PathVariable String id) {
        portfolioService.deleteMessage(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/projects")
    public Project createProject(@Valid @RequestBody ProjectRequest request) { return portfolioService.saveProject(request, null); }

    @PutMapping("/projects/{id}")
    public Project updateProject(@PathVariable String id, @Valid @RequestBody ProjectRequest request) {
        return portfolioService.saveProject(request, id);
    }

    @DeleteMapping("/projects/{id}")
    public ResponseEntity<Void> deleteProject(@PathVariable String id) {
        portfolioService.deleteProject(id);
        return ResponseEntity.noContent().build();
    }
}
