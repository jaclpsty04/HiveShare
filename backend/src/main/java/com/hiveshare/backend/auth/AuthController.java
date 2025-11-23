package com.hiveshare.backend.auth;

import com.hiveshare.backend.user.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody @jakarta.validation.Valid RegisterRequest req) {

        // Validate required fields
        if (req.getName() == null || req.getName().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Name is required");
        }
        if (req.getPassword() == null || req.getPassword().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Password is required");
        }

        // Validate .edu email only if provided
        // We do not force all users to use .edu (high-risk actions will require it later)
        if (req.getSchoolEmail() != null && 
            !req.getSchoolEmail().endsWith(".edu")) {
            return ResponseEntity.badRequest().body("Email must end with .edu");
        }

        // Check duplicate user
        if (req.getSchoolEmail() != null 
            && userRepository.findBySchoolEmail(req.getSchoolEmail()).isPresent()) {
            return ResponseEntity.badRequest().body("User already exists");
        }

        // Create user entity
        User user = User.builder()
                .name(req.getName())
                .schoolEmail(req.getSchoolEmail())
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .creditScore(60)
                .build();

        userRepository.save(user);

        return ResponseEntity.ok("Register success");
    }

@PostMapping("/login")
public ResponseEntity<?> login(@RequestBody LoginRequest req) {

    // find user by email
    var user = userRepository.findBySchoolEmail(req.getSchoolEmail())
            .orElse(null);

    if (user == null) {
        return ResponseEntity.badRequest().body("User not found");
    }

    // check password with BCrypt
    if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
        return ResponseEntity.badRequest().body("Invalid password");
    }

    // Log user info for debugging
    System.out.println("Login successful for user: " + user.getName() + " (ID: " + user.getId() + ")");
    
    // return basic user info
    return ResponseEntity.ok(
            new LoginResponse(
                    user.getId(),  // This will be mapped to 'id' field
                    user.getName(),
                    user.getCreditScore()
            )
    );
}

}
