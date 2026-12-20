package com.abhishekgupta.portfolio.config;

import com.abhishekgupta.portfolio.model.AdminUser;
import com.abhishekgupta.portfolio.model.Project;
import com.abhishekgupta.portfolio.repository.AdminUserRepository;
import com.abhishekgupta.portfolio.repository.ProjectRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final AdminUserRepository adminRepo;
    private final ProjectRepository projectRepo;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.username}")
    private String adminUsername;

    @Value("${app.admin.password}")
    private String adminPassword;

    public DataSeeder(AdminUserRepository adminRepo, ProjectRepository projectRepo, PasswordEncoder passwordEncoder) {
        this.adminRepo = adminRepo;
        this.projectRepo = projectRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (adminUsername == null || adminUsername.isBlank() || adminPassword == null || adminPassword.length() < 12) {
            throw new IllegalStateException("ADMIN_USERNAME and a 12-character ADMIN_PASSWORD are required");
        }
        if (adminRepo.findByUsername(adminUsername).isEmpty()) {
            AdminUser admin = new AdminUser();
            admin.setUsername(adminUsername);
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
            adminRepo.save(admin);
        }

        if (projectRepo.count() == 0) {
            Project p1 = new Project();
            p1.setTitle("Employee Management System");
            p1.setStatus("Full-Stack Project");
            p1.setSummary("Employee information management application built with Java, Spring Boot, MySQL, and REST APIs.");
            p1.setOverview("Developed an Employee Management System using Java and Spring Boot to manage employee information.");
            p1.setProblemStatement("");
            p1.setSolution("Implemented create, read, update, and delete operations for employee records, backed by MySQL and REST APIs.");
            p1.setArchitecture("Organized the application into layers to keep the code easier to understand, manage, and maintain.");
            p1.setTechDecisions("Used Java, Spring Boot, MySQL, and REST APIs for the application and its employee data workflows.");
            p1.setChallenges("");
            p1.setFeatures(List.of("Add employee records", "View employee records", "Update employee records", "Delete employee records", "MySQL persistence", "Role-based access control"));
            p1.setTechnologies(List.of("Java", "Spring Boot", "MySQL", "REST APIs"));

            Project p2 = new Project();
            p2.setTitle("Velora Showroom Management Project");
            p2.setStatus("Completed Full-Stack Project");
            p2.setSummary("Full-stack showroom inventory and vehicle catalog platform with search, filtering, REST API integration, and MongoDB persistence.");
            p2.setOverview("Designed and built a responsive vehicle showroom management web application for cataloging inventory and inspecting vehicle details.");
            p2.setProblemStatement("Showroom staff needed a centralized digital catalog to filter models and inspect specifications.");
            p2.setSolution("Developed a React and Bootstrap frontend consuming RESTful Node.js/Express endpoints backed by MongoDB.");
            p2.setArchitecture("Client-server REST architecture with React state management, Express API routing, and MongoDB document storage.");
            p2.setTechDecisions("Selected MongoDB for flexible vehicle specification attributes and React for responsive filtering.");
            p2.setChallenges("Structuring consistent API response contracts between Express endpoints and React filter controls.");
            p2.setFeatures(List.of("Vehicle inventory", "Vehicle details", "Search and filtering", "REST API integration", "MongoDB persistence", "Responsive interface"));
            p2.setTechnologies(List.of("React", "Node.js", "Express", "Bootstrap 5", "MongoDB"));

            Project p3 = new Project();
            p3.setTitle("E-Commerce-Website");
            p3.setStatus("Completed Frontend Project");
            p3.setSummary("Responsive storefront featuring dynamic REST API product listings, product detail views, and interactive shopping cart state management.");
            p3.setOverview("Created a modern e-commerce frontend interface demonstrating asynchronous API consumption and stateful cart workflows.");
            p3.setProblemStatement("Needed a clean storefront interface capable of handling dynamic product catalogs and cart state.");
            p3.setSolution("Built modular frontend components connected to product REST endpoints with real-time cart calculations.");
            p3.setArchitecture("Component-driven frontend architecture with centralized cart state and asynchronous API handlers.");
            p3.setTechDecisions("Focused on responsive grid layouts and immediate UI feedback for cart mutations.");
            p3.setChallenges("Synchronizing asynchronous API loading states with local cart persistence.");
            p3.setFeatures(List.of("Product listing", "API integration", "Product details", "Shopping cart", "Cart state management", "Responsive frontend"));
            p3.setTechnologies(List.of("React", "JavaScript", "HTML5", "CSS3", "REST API"));

            Project p4 = new Project();
            p4.setTitle("Secure User Management System");
            p4.setStatus("Backend Engineering Track (Completed)");
            p4.setSummary("Layered Spring Boot 3 REST API implementing Spring Security, JWT authentication, role-based authorization, and MySQL persistence.");
            p4.setOverview("Developed during a 30-day intermediate Java and Spring Boot backend development track focused on security and layered architecture.");
            p4.setProblemStatement("Securing stateless REST APIs requires cryptographic token verification, password hashing, and role enforcement.");
            p4.setSolution("Built a Controller-Service-Repository backend with BCrypt hashing, JWT filters, and transactional user CRUD operations.");
            p4.setArchitecture("Spring Boot 3 layered architecture with Spring Security filter chain, DTO validation, and relational persistence.");
            p4.setTechDecisions("Used stateless JWT authentication and Bean Validation to enforce strict API contracts.");
            p4.setChallenges("Configuring custom Spring Security filter chains and clean JSON error responses.");
            p4.setFeatures(List.of("Authentication", "JWT", "Protected endpoints", "User CRUD", "Profile management", "Database integration"));
            p4.setTechnologies(List.of("Java 17", "Spring Boot 3", "Spring Security", "JWT", "MySQL", "Postman"));

            projectRepo.saveAll(List.of(p1, p2, p3, p4));
        }
    }
}
