package com.rubixresearch.users;

import com.rubixresearch.exception.ResourceNotFoundException;
import com.rubixresearch.users.dto.UserRequestDTO;
import com.rubixresearch.users.dto.UserResponseDTO;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {
    private final UserRepo userRepo;

    public UserService(UserRepo userRepo) {
        this.userRepo = userRepo;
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
                user.getCreatedAt()
        );
    }

    public List<UserResponseDTO> getAllUsers() {
        return userRepo.findAll().stream().map(this::mapToResponse).toList();
    }

    public UserResponseDTO insertUser(UserRequestDTO requestDTO) {
        User user = new User(
                requestDTO.name(),
                requestDTO.mail(),
                requestDTO.password(),
                requestDTO.role(),
                requestDTO.department(),
                requestDTO.status()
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
        user.setName(requestDTO.name());
        user.setMail(requestDTO.mail());
        user.setPassword(requestDTO.password());
        user.setRole(requestDTO.role());
        user.setDepartment(requestDTO.department());
        user.setStatus(requestDTO.status());

        User update = userRepo.save(user);
        return mapToResponse(update);
    }

    public void deleteUser(String userId) {
        if (!userRepo.existsById(userId)) {
            throw new ResourceNotFoundException("User ID: " + userId + " not found");
        }
        userRepo.deleteById(userId);
    }
}
