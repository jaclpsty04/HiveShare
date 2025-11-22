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
    private String title;

    // Description or details
    private String description;

    // User who created this order (creator)
    private Long creatorId;

    // User who joined this order (participant). Null if nobody joined.
    private Long joinerId;

    // Order status: OPEN / JOINED / COMPLETED
    @Enumerated(EnumType.STRING)
    private OrderStatus status;
}
