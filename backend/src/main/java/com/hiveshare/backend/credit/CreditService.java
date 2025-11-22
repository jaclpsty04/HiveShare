package com.hiveshare.backend.credit;

import com.hiveshare.backend.user.User;
import com.hiveshare.backend.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CreditService {

    private final UserRepository userRepository;

    public void increaseCredit(Long userId, int amount) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setCreditScore(user.getCreditScore() + amount);
        user.setCompletedOrders(user.getCompletedOrders() + 1);
        userRepository.save(user);
    }

    public void decreaseCredit(Long userId, int amount) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setCreditScore(user.getCreditScore() - amount);
        user.setCancellationCount(user.getCancellationCount() + 1);
        userRepository.save(user);
    }
}
