package com.abhishekgupta.portfolio.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record VisitRequest(
    @NotBlank @Size(max = 100) String sessionId,
    @Size(max = 100) String route,
    @Size(max = 50) String deviceCategory,
    @Size(max = 50) String browserCategory,
    @Size(max = 80) String timezone
) {}
