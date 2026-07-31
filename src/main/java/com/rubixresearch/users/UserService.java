package com.rubixresearch.users;

import com.rubixresearch.exception.ResourceNotFoundException;
import com.rubixresearch.users.dto.UserRequestDTO;
import com.rubixresearch.users.dto.UserResponseDTO;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {
    private final UserRepo userRepo;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepo userRepo, PasswordEncoder passwordEncoder) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
    }

    //helper method
    private UserResponseDTO mapToResponse(User user) {
        return new UserResponseDTO(
                user.getUserId(),
                user.getName(),
                user.getMail(),
                user.getRole(),
                user.getDepartment(),
                user.getStatus(),
                user.getSavedPaperIds(),
                user.getCreatedAt()
        );
    }

    public List<UserResponseDTO> getAllUsers() {
        return userRepo.findAll().stream().map(this::mapToResponse).toList();
    }

    public UserResponseDTO insertUser(UserRequestDTO requestDTO) {
        if (requestDTO.password() == null || requestDTO.password().isBlank()) {
            throw new IllegalArgumentException("Password is required");
        }
        if (userRepo.existsByMail(requestDTO.mail())) {
            throw new IllegalArgumentException("Email already in use");
        }
        User user = new User(
                requestDTO.name(),
                requestDTO.mail(),
                passwordEncoder.encode(requestDTO.password()),
                UserRole.from(requestDTO.role()).name(),
                requestDTO.department(),
                normalizeStatus(requestDTO.status())
        );
        User saved = userRepo.save(user);
        return mapToResponse(saved);
    }

    public UserResponseDTO getUserById(String userId) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User ID: " + userId + " not found"));
        return mapToResponse(user);
    }

    public UserResponseDTO updateUser(String userId, UserRequestDTO requestDTO) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User ID: " + userId + " not found"));
        userRepo.findByMail(requestDTO.mail())
                .filter(existing -> !existing.getUserId().equals(userId))
                .ifPresent(existing -> {
                    throw new IllegalArgumentException("Email already in use");
                });
        user.setName(requestDTO.name());
        user.setMail(requestDTO.mail());
        if (requestDTO.password() != null && !requestDTO.password().isBlank()) {
            user.setPassword(passwordEncoder.encode(requestDTO.password()));
        }
        user.setRole(UserRole.from(requestDTO.role()).name());
        user.setDepartment(requestDTO.department());
        user.setStatus(normalizeStatus(requestDTO.status()));

        User update = userRepo.save(user);
        return mapToResponse(update);
    }

    public void deleteUser(String userId) {
        if (!userRepo.existsById(userId)) {
            throw new ResourceNotFoundException("User ID: " + userId + " not found");
        }
        userRepo.deleteById(userId);
    }

    public UserResponseDTO updateRole(String userId, String role) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User ID: " + userId + " not found"));
        user.setRole(UserRole.from(role).name());
        return mapToResponse(userRepo.save(user));
    }

    private String normalizeStatus(String status) {
        return status == null || status.isBlank() ? "active" : status.trim().toLowerCase();
    }
}
