package com.hiveshare.backend.auth;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

// DTO used for user registration request
// Lombok generates getters, setters, toString, equals, hashCode
@Data
public class RegisterRequest {
    @NotBlank(message = "Name is required")
    private String name;          // user's display name
    
    private String schoolEmail;   // Optional, but required for high-risk actions
    
    @NotBlank(message = "Password is required")
    private String password;      // plain text password (will be hashed)
}
