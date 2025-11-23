package com.hiveshare.backend.order;

import com.hiveshare.backend.credit.CreditService;
import com.hiveshare.backend.user.User;
import com.hiveshare.backend.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final CreditService creditService;

    /**
     * Create a new order (by creator)
     */
    @PostMapping("/create")
    public ResponseEntity<?> createOrder(@RequestBody CreateOrderRequest req) {
        try {
            // Log received request for debugging
            System.out.println("Received create order request:");
            System.out.println("Creator ID: " + req.getCreatorId());
            System.out.println("Title: " + req.getTitle());
            System.out.println("Type: " + req.getType());
            
            // Validate required fields
            if (req.getCreatorId() == null) {
                System.out.println("ERROR: Creator ID is null!");
                return ResponseEntity.badRequest().body("Creator ID is required");
            }
            if (req.getTitle() == null || req.getTitle().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Title is required");
            }
            if (req.getTime() == null || req.getTime().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Time is required");
            }
            if (req.getPickupSpot() == null || req.getPickupSpot().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Pickup spot is required");
            }
            if (req.getMaxParticipants() == null || req.getMaxParticipants() < 1) {
                return ResponseEntity.badRequest().body("Max participants must be at least 1");
            }

            // Log all users in database for debugging
            System.out.println("All users in database:");
            userRepository.findAll().forEach(u -> 
                System.out.println("  User ID: " + u.getId() + ", Name: " + u.getName() + ", Email: " + u.getSchoolEmail())
            );
            System.out.println("Looking for creator with ID: " + req.getCreatorId());
            
            User creator = userRepository.findById(req.getCreatorId())
                    .orElse(null);
            if (creator == null) {
                System.out.println("ERROR: Creator with ID " + req.getCreatorId() + " not found in database!");
                return ResponseEntity.badRequest().body("Creator not found. Please make sure you are logged in with a valid account.");
            }
            
            System.out.println("Found creator: " + creator.getName() + " (ID: " + creator.getId() + ")");

            Order order = Order.builder()
                    .creatorId(req.getCreatorId())
                    .type(req.getType())
                    .title(req.getTitle())
                    .time(req.getTime())
                    .pickupSpot(req.getPickupSpot())
                    .fulfillment(req.getFulfillment())
                    .maxParticipants(req.getMaxParticipants())
                    .costPerPerson(req.getCostPerPerson())
                    .lat(req.getLat())
                    .lng(req.getLng())
                    .category(req.getCategory())
                    .description("") // Set default empty description if not provided
                    .status(OrderStatus.OPEN)
                    .build();

            Order savedOrder = orderRepository.save(order);

            return ResponseEntity.ok(savedOrder.getId());
        } catch (Exception e) {
            e.printStackTrace(); // Log the full stack trace
            return ResponseEntity.status(500).body("Error creating order: " + e.getMessage());
        }
    }

    /**
     * Get all orders (for demo we return all)
     */
    @GetMapping("/all")
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    /**
     * Get a single order by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getOrder(@PathVariable Long id) {
        Order order = orderRepository.findById(id)
                .orElse(null);
        if (order == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(order);
    }

    /**
     * Join an order as participant (user B)
     */
    @PostMapping("/join")
    public ResponseEntity<?> joinOrder(@RequestBody JoinOrderRequest req) {
        Order order = orderRepository.findById(req.getOrderId())
                .orElseThrow(() -> new RuntimeException("Order not found"));

        // Prevent creator from joining their own order
        if (order.getCreatorId().equals(req.getUserId())) {
            return ResponseEntity.badRequest().body("You cannot join your own order");
        }

        // Check if order is already full or completed
        if (order.getStatus() == OrderStatus.COMPLETED) {
            return ResponseEntity.badRequest().body("Order is already completed");
        }

        // Check if user has already joined
        if (order.getJoinerId() != null && order.getJoinerId().equals(req.getUserId())) {
            return ResponseEntity.badRequest().body("You have already joined this order");
        }

        // Check if order is already full (someone else joined)
        if (order.getJoinerId() != null && !order.getJoinerId().equals(req.getUserId())) {
            return ResponseEntity.badRequest().body("Order is already full");
        }

        order.setJoinerId(req.getUserId());
        order.setStatus(OrderStatus.JOINED);
        orderRepository.save(order);

        return ResponseEntity.ok("User " + req.getUserId() + " joined order " + order.getId());
    }

    /**
     * Leave an order (participant can leave before completion)
     */
    @PostMapping("/leave")
    public ResponseEntity<?> leaveOrder(@RequestBody JoinOrderRequest req) {
        Order order = orderRepository.findById(req.getOrderId())
                .orElseThrow(() -> new RuntimeException("Order not found"));

        // Only the joiner can leave
        if (order.getJoinerId() == null || !order.getJoinerId().equals(req.getUserId())) {
            return ResponseEntity.badRequest().body("You are not a participant of this order");
        }

        // Cannot leave if order is completed
        if (order.getStatus() == OrderStatus.COMPLETED) {
            return ResponseEntity.badRequest().body("Cannot leave a completed order");
        }

        // Remove joiner and set status back to OPEN
        order.setJoinerId(null);
        order.setStatus(OrderStatus.OPEN);
        orderRepository.save(order);

        return ResponseEntity.ok("User " + req.getUserId() + " left order " + order.getId());
    }

    /**
     * Complete an order (only creator needs to confirm)
     * Both creator and joiner get credit increase.
     */
    @PostMapping("/complete")
    public ResponseEntity<?> completeOrder(@RequestBody CompleteOrderRequest req) {
        Order order = orderRepository.findById(req.getOrderId())
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (order.getStatus() == OrderStatus.COMPLETED) {
            return ResponseEntity.badRequest().body("Order already completed");
        }

        // Update status
        order.setStatus(OrderStatus.COMPLETED);
        orderRepository.save(order);

        // Increase credit for creator (always gets +5)
        creditService.increaseCredit(order.getCreatorId(), 5);

        // Increase credit for joiner if exists (also gets +5)
        if (order.getJoinerId() != null) {
            creditService.increaseCredit(order.getJoinerId(), 5);
        }

        return ResponseEntity.ok("Order completed. All participants received +5 credit points.");
    }
}

