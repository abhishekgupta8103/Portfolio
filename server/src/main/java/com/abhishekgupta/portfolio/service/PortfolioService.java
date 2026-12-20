package com.abhishekgupta.portfolio.service;

import com.abhishekgupta.portfolio.dto.ContactRequest;
import com.abhishekgupta.portfolio.dto.VisitRequest;
import com.abhishekgupta.portfolio.dto.ProjectRequest;
import com.abhishekgupta.portfolio.mapper.SanitizationMapper;
import com.abhishekgupta.portfolio.exception.ResourceNotFoundException;
import com.abhishekgupta.portfolio.model.ContactMessage;
import com.abhishekgupta.portfolio.model.Project;
import com.abhishekgupta.portfolio.model.VisitorLog;
import com.abhishekgupta.portfolio.repository.ContactMessageRepository;
import com.abhishekgupta.portfolio.repository.ProjectRepository;
import com.abhishekgupta.portfolio.repository.VisitorLogRepository;
import org.springframework.stereotype.Service;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.data.domain.Sort;

@Service
public class PortfolioService {

    private final ProjectRepository projectRepo;
    private final ContactMessageRepository contactRepo;
    private final VisitorLogRepository visitorRepo;
    private final SanitizationMapper sanitizer;

    public PortfolioService(
        ProjectRepository projectRepo,
        ContactMessageRepository contactRepo,
        VisitorLogRepository visitorRepo,
        SanitizationMapper sanitizer
    ) {
        this.projectRepo = projectRepo;
        this.contactRepo = contactRepo;
        this.visitorRepo = visitorRepo;
        this.sanitizer = sanitizer;
    }

    public List<Project> getVisibleProjects() { return projectRepo.findByVisibleTrue(Sort.by(Sort.Direction.DESC, "createdAt")); }
    public Project saveProject(ProjectRequest request, String id) {
        Project project = id == null ? new Project() : projectRepo.findById(id).orElseThrow(() ->
            new ResourceNotFoundException("Project not found"));
        project.setTitle(sanitizer.sanitize(request.title()));
        project.setStatus(sanitizer.sanitize(request.status()));
        project.setSummary(sanitizer.sanitize(request.summary()));
        project.setOverview(sanitizer.sanitize(request.overview()));
        project.setProblemStatement(sanitizer.sanitize(request.problemStatement()));
        project.setSolution(sanitizer.sanitize(request.solution()));
        project.setArchitecture(sanitizer.sanitize(request.architecture()));
        project.setTechDecisions(sanitizer.sanitize(request.techDecisions()));
        project.setChallenges(sanitizer.sanitize(request.challenges()));
        project.setFeatures(request.features());
        project.setTechnologies(request.technologies());
        project.setImageUrl(sanitizer.sanitize(request.imageUrl()));
        project.setGithubUrl(sanitizer.sanitize(request.githubUrl()));
        project.setLiveDemoUrl(sanitizer.sanitize(request.liveDemoUrl()));
        project.setVisible(request.visible());
        return projectRepo.save(project);
    }
    public void deleteProject(String id) { projectRepo.deleteById(id); }

    public ContactMessage submitContact(ContactRequest req) {
        ContactMessage msg = new ContactMessage();
        msg.setReferenceId("AG-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        msg.setFullName(sanitizer.sanitize(req.fullName()));
        msg.setEmail(sanitizer.sanitize(req.email()));
        msg.setSubject(sanitizer.sanitize(req.subject()));
        msg.setMessage(sanitizer.sanitize(req.message()));
        return contactRepo.save(msg);
    }

    public void recordVisit(VisitRequest req) {
        if (visitorRepo.findBySessionId(req.sessionId()).isPresent()) return;
        VisitorLog log = new VisitorLog();
        log.setSessionId(sanitizer.sanitize(req.sessionId()));
        log.setRoute(sanitizer.sanitize(req.route()));
        log.setDeviceCategory(sanitizer.sanitize(req.deviceCategory()));
        log.setBrowserCategory(sanitizer.sanitize(req.browserCategory()));
        log.setTimezone(sanitizer.sanitize(req.timezone()));
        visitorRepo.save(log);
    }

    public Map<String, Object> getPublicStats() {
        return Map.of("totalViews", visitorRepo.count());
    }

    public Map<String, Object> getAdminDashboard() {
        Instant startOfDay = Instant.now().truncatedTo(ChronoUnit.DAYS);
        return Map.of(
            "totalVisits", visitorRepo.count(),
            "todayVisits", visitorRepo.countByVisitedAtAfter(startOfDay),
            "totalMessages", contactRepo.count(),
            "totalProjects", projectRepo.count()
        );
    }

    public List<ContactMessage> getAllMessages() { return contactRepo.findAllByOrderByCreatedAtDesc(); }
    public void markMessageRead(String id) {
        contactRepo.findById(id).ifPresent(m -> { m.setRead(true); contactRepo.save(m); });
    }
    public void deleteMessage(String id) { contactRepo.deleteById(id); }
}
