package com.hiveshare.backend.order;

public enum OrderStatus {
    OPEN,       // Created, waiting for someone to join
    JOINED,     // Someone has joined
    COMPLETED   // Order completed
}

