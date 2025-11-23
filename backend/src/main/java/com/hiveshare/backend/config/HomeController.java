package com.hiveshare.backend.config;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
public class HomeController {

    @GetMapping("/")
    public Map<String, Object> home() {
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Welcome to HiveShare Backend API");
        response.put("version", "0.0.1-SNAPSHOT");
        response.put("endpoints", Map.of(
            "register", "POST /api/auth/register",
            "h2-console", "GET /h2-console"
        ));
        return response;
    }
}

