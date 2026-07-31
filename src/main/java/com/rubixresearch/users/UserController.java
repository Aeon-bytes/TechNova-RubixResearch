package com.rubixresearch.users;

import com.rubixresearch.users.dto.UserRequestDTO;
import com.rubixresearch.users.dto.UserResponseDTO;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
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
    public List<UserResponseDTO> getAllUsers() {
        return userService.getAllUsers();
    }

    @GetMapping("{userId}")
    public UserResponseDTO getUserById(@PathVariable String userId) {
        return userService.getUserById(userId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponseDTO addUser(@Valid @NotNull @RequestBody UserRequestDTO requestDTO) {
        return userService.insertUser(requestDTO);
    }

    @PutMapping("{userId}")
    public UserResponseDTO updateUser(@PathVariable String userId, @Valid @NotNull @RequestBody UserRequestDTO requestDTO) {
        return userService.updateUser(userId, requestDTO);
    }

    @DeleteMapping("{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUser(@PathVariable String userId) {
        userService.deleteUser(userId);
    }
}
