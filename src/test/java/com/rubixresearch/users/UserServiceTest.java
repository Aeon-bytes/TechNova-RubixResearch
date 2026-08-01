package com.rubixresearch.users;

import com.rubixresearch.exception.ResourceNotFoundException;
import com.rubixresearch.users.dto.UserRequestDTO;
import com.rubixresearch.users.dto.UserResponseDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepo userRepo;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = new User("Alice Smith", "alice@example.com", "encoded_pwd", "STUDENT", "CS", "active");
        sampleUser.setUserId("user-1");
    }

    @Test
    void testGetAllUsers() {
        when(userRepo.findAll()).thenReturn(List.of(sampleUser));

        List<UserResponseDTO> users = userService.getAllUsers();
        assertEquals(1, users.size());
        assertEquals("Alice Smith", users.get(0).name());
        assertEquals("alice@example.com", users.get(0).mail());
    }

    @Test
    void testGetUserByIdSuccess() {
        when(userRepo.findById("user-1")).thenReturn(Optional.of(sampleUser));

        UserResponseDTO user = userService.getUserById("user-1");
        assertNotNull(user);
        assertEquals("user-1", user.userId());
        assertEquals("Alice Smith", user.name());
    }

    @Test
    void testGetUserByIdNotFound() {
        when(userRepo.findById("user-999")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> userService.getUserById("user-999"));
    }

    @Test
    void testInsertUserSuccess() {
        UserRequestDTO requestDTO = new UserRequestDTO("Alice Smith", "alice@example.com", "raw_password", "STUDENT", "CS", "active");

        when(userRepo.existsByMail("alice@example.com")).thenReturn(false);
        when(passwordEncoder.encode("raw_password")).thenReturn("encoded_pwd");
        when(userRepo.save(any(User.class))).thenReturn(sampleUser);

        UserResponseDTO response = userService.insertUser(requestDTO);
        assertNotNull(response);
        assertEquals("alice@example.com", response.mail());
        verify(passwordEncoder).encode("raw_password");
        verify(userRepo).save(any(User.class));
    }

    @Test
    void testInsertUserMissingPassword() {
        UserRequestDTO requestDTO = new UserRequestDTO("Alice Smith", "alice@example.com", "", "STUDENT", "CS", "active");

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () -> userService.insertUser(requestDTO));
        assertEquals("Password is required", ex.getMessage());
    }

    @Test
    void testInsertUserDuplicateEmail() {
        UserRequestDTO requestDTO = new UserRequestDTO("Alice Smith", "alice@example.com", "raw_password", "STUDENT", "CS", "active");

        when(userRepo.existsByMail("alice@example.com")).thenReturn(true);

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () -> userService.insertUser(requestDTO));
        assertEquals("Email already in use", ex.getMessage());
    }

    @Test
    void testUpdateUserSuccess() {
        UserRequestDTO updateDTO = new UserRequestDTO("Alice Updated", "alice@example.com", "new_password", "STAFF", "EE", "active");

        when(userRepo.findById("user-1")).thenReturn(Optional.of(sampleUser));
        when(userRepo.findByMail("alice@example.com")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.encode("new_password")).thenReturn("encoded_new_pwd");
        when(userRepo.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        UserResponseDTO response = userService.updateUser("user-1", updateDTO);
        assertEquals("Alice Updated", response.name());
        assertEquals("STAFF", response.role());
    }

    @Test
    void testUpdateUserEmailConflict() {
        User existingOther = new User("Bob", "bob@example.com", "pwd", "STUDENT", "CS", "active");
        existingOther.setUserId("user-2");

        UserRequestDTO updateDTO = new UserRequestDTO("Alice Updated", "bob@example.com", "", "STAFF", "EE", "active");

        when(userRepo.findById("user-1")).thenReturn(Optional.of(sampleUser));
        when(userRepo.findByMail("bob@example.com")).thenReturn(Optional.of(existingOther));

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () -> userService.updateUser("user-1", updateDTO));
        assertEquals("Email already in use", ex.getMessage());
    }

    @Test
    void testDeleteUserSuccess() {
        when(userRepo.existsById("user-1")).thenReturn(true);

        userService.deleteUser("user-1");
        verify(userRepo).deleteById("user-1");
    }

    @Test
    void testDeleteUserNotFound() {
        when(userRepo.existsById("user-999")).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> userService.deleteUser("user-999"));
    }

    @Test
    void testUpdateRoleSuccess() {
        when(userRepo.findById("user-1")).thenReturn(Optional.of(sampleUser));
        when(userRepo.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        UserResponseDTO updated = userService.updateRole("user-1", "STAFF");
        assertEquals("STAFF", updated.role());
    }
}
