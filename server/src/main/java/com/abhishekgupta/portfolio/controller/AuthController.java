package com.abhishekgupta.portfolio.controller;

import com.abhishekgupta.portfolio.dto.LoginRequest;
import com.abhishekgupta.portfolio.repository.AdminUserRepository;
import com.abhishekgupta.portfolio.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AdminUserRepository adminRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(AdminUserRepository adminRepo, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.adminRepo = adminRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public Map<String, String> login(@Valid @RequestBody LoginRequest request) {
        var user = adminRepo.findByUsername(request.username())
            .orElseThrow(() -> new IllegalArgumentException("Invalid admin credentials"));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid admin credentials");
        }
        return Map.of("token", jwtService.generateToken(user.getUsername()));
    }
}
