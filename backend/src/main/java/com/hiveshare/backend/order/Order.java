package com.hiveshare.backend.order;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Title shown in the list
    @Column(nullable = false)
    private String title;

    // Description or details
    @Column(nullable = true, length = 1000)
    private String description;

    // User who created this order (creator)
    @Column(nullable = false)
    private Long creatorId;

    // User who joined this order (participant). Null if nobody joined.
    @Column(nullable = true)
    private Long joinerId;

    // Order status: OPEN / JOINED / COMPLETED
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrderStatus status;
    
    @Column(nullable = true)
    private String type;
    
    @Column(nullable = false)
    private String time;
    
    @Column(nullable = false)
    private String pickupSpot;
    
    @Column(nullable = true)
    private String fulfillment;
    
    @Column(nullable = false)
    private Integer maxParticipants;
    
    @Column(nullable = true)
    private Double costPerPerson;
    
    // Location coordinates for map display
    @Column(nullable = true)
    private Double lat;
    
    @Column(nullable = true)
    private Double lng;
    
    // Category for filtering (e.g., "food", "grocery", "transport")
    @Column(nullable = true)
    private String category;
    
}

