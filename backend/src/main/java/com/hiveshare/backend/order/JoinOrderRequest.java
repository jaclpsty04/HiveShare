package com.hiveshare.backend.order;

import lombok.Data;

@Data
public class JoinOrderRequest {
    private Long orderId;
    private Long userId;
}

