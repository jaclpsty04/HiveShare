package com.hiveshare.backend.order;

import com.hiveshare.backend.credit.CreditService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderRepository orderRepository;
    private final CreditService creditService;

    /**
     * Create a new order (by creator)
     */
    @PostMapping("/create")
    public ResponseEntity<?> createOrder(@RequestBody CreateOrderRequest req) {
        Order order = Order.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .creatorId(req.getCreatorId())
                .status(OrderStatus.OPEN)
                .build();

        orderRepository.save(order);
        return ResponseEntity.ok("Order created");
    }

    /**
     * Get all orders (for demo we return all)
     */
    @GetMapping("/all")
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    /**
     * Join an order as participant (user B)
     */
    @PostMapping("/join")
    public ResponseEntity<?> joinOrder(@RequestBody JoinOrderRequest req) {
        Order order = orderRepository.findById(req.getOrderId())
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (order.getJoinerId() != null) {
            return ResponseEntity.badRequest().body("Order already joined");
        }

        order.setJoinerId(req.getUserId());
        order.setStatus(OrderStatus.JOINED);
        orderRepository.save(order);

        return ResponseEntity.ok("User " + req.getUserId() + " joined order " + order.getId());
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

        // Increase credit for creator
        creditService.increaseCredit(order.getCreatorId(), 5);

        // Increase credit for joiner if exists
        if (order.getJoinerId() != null) {
            creditService.increaseCredit(order.getJoinerId(), 5);
        }

        return ResponseEntity.ok("Order completed, credit updated.");
    }
}

/**
 * DTO for create order
 */
@Data
class CreateOrderRequest {
    private String title;
    private String description;
    private Long creatorId;
}

/**
 * DTO for join order
 */
@Data
class JoinOrderRequest {
    private Long orderId;
    private Long userId;
}

/**
 * DTO for complete order
 */
@Data
class CompleteOrderRequest {
    private Long orderId;
}
