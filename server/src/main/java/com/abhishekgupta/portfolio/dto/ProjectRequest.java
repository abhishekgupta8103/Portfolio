package com.abhishekgupta.portfolio.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

public record ProjectRequest(
    @NotBlank @Size(max = 150) String title,
    @NotBlank @Size(max = 200) String status,
    @NotBlank @Size(max = 500) String summary,
    @NotBlank @Size(max = 3000) String overview,
    @Size(max = 3000) String problemStatement,
    @Size(max = 3000) String solution,
    @Size(max = 3000) String architecture,
    @Size(max = 3000) String techDecisions,
    @Size(max = 3000) String challenges,
    @Size(max = 50) List<@Size(max = 100) String> features,
    @Size(max = 50) List<@Size(max = 100) String> technologies,
    @Size(max = 500) String imageUrl,
    @Size(max = 500) String githubUrl,
    @Size(max = 500) String liveDemoUrl,
    boolean visible
) {}
