package com.hiveshare.backend.auth;

import lombok.Data;

@Data
public class LoginRequest {
    private String schoolEmail;
    private String password;
}
