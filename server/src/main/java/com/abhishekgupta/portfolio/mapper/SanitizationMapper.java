package com.abhishekgupta.portfolio.mapper;

import org.springframework.stereotype.Component;

@Component
public class SanitizationMapper {
    public String sanitize(String input) {
        if (input == null) return "";
        return input.replaceAll("<[^>]*>", "").trim();
    }
}
