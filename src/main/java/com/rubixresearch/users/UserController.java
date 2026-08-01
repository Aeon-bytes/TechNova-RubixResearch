package com.rubixresearch.users;

import com.rubixresearch.users.dto.UserRequestDTO;
import com.rubixresearch.users.dto.UserResponseDTO;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/v1/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }


    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserResponseDTO> getAllUsers() {
        return userService.getAllUsers();
    }

    @GetMapping("{userId}")
    @PreAuthorize("hasRole('ADMIN') or @userAuthorization.isSelf(#userId, authentication.name)")
    public UserResponseDTO getUserById(@PathVariable String userId) {
        return userService.getUserById(userId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponseDTO addUser(@Valid @NotNull @RequestBody UserRequestDTO requestDTO) {
        return userService.insertUser(requestDTO);
    }

    @PutMapping("{userId}")
    @PreAuthorize("hasRole('ADMIN') or @userAuthorization.isSelf(#userId, authentication.name)")
    public UserResponseDTO updateUser(@PathVariable String userId, @Valid @NotNull @RequestBody UserRequestDTO requestDTO) {
        return userService.updateUser(userId, requestDTO);
    }

    @PatchMapping("{userId}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponseDTO updateRole(@PathVariable String userId, @RequestParam String role) {
        return userService.updateRole(userId, role);
    }

    @DeleteMapping("{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteUser(@PathVariable String userId) {
        userService.deleteUser(userId);
    }
}
