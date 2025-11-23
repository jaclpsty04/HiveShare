package com.hiveshare.backend.auth;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class LoginResponse {
    private Long id;  // Changed from userId to id to match frontend
    private String name;
    private Integer creditScore;
}
