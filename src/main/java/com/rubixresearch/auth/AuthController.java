package com.rubixresearch.auth;

import com.rubixresearch.users.User;
import com.rubixresearch.users.UserRepo;
import com.rubixresearch.users.dto.UserResponseDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepo userRepository;

    @PostMapping("/register")
    public ResponseEntity register(@RequestBody User user) {
        if (userRepository.findByMail(user.getMail()).isPresent()) {
            return ResponseEntity.badRequest().body("Email already in use");
        }
        userRepository.save(user);
        return ResponseEntity.ok("User registered successfully");
    }

    @PostMapping("/login")
    public ResponseEntity login(@RequestBody User loginUser) {
        Optional<User> user = userRepository.findByMail(loginUser.getMail());
        if (user.isPresent() && user.get().getPassword().equals(loginUser.getPassword())) {
            return ResponseEntity.ok("Login successful. User ID: " + user.get().getUserId());
        }
        return ResponseEntity.status(401).body("Invalid credentials");
    }
}