package com.hiveshare.backend.order;

import lombok.Data;

@Data
public class CreateOrderRequest {
    private Long creatorId;        // required
    private String type;           // group_buy / ride_share
    private String title;          // required
    private String time;           // required (string is OK for demo)
    private String pickupSpot;     // required
    private String fulfillment;    // pickup_only / pickup_or_delivery
    private Integer maxParticipants;
    private Double costPerPerson;
    private Double lat;            // latitude for map
    private Double lng;            // longitude for map
    private String category;       // category key (e.g., "food", "grocery")
}

