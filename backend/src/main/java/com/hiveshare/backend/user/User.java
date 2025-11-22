package com.hiveshare.backend.user;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Display name of the user
    private String name;

    // School email (.edu). 
    // Optional for low-risk actions, required for high-risk actions (like carpool or roommate matching)
    @Column(unique = true, nullable = true)
    private String schoolEmail;

    // Hashed password
    private String passwordHash;

    // Credit score system
    // Default: 60 points
    @Builder.Default
    private Integer creditScore = 60;

    // Number of successfully completed orders
    @Builder.Default
    private Integer completedOrders = 0;

    // Number of cancellations
    @Builder.Default
    private Integer cancellationCount = 0;
}
