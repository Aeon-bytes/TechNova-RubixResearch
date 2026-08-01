package com.rubixresearch.users;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.rubixresearch.exception.GlobalExceptionHandler;
import com.rubixresearch.exception.ResourceNotFoundException;
import com.rubixresearch.users.dto.UserRequestDTO;
import com.rubixresearch.users.dto.UserResponseDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class UserControllerTest {

    private MockMvc mockMvc;

    @Mock
    private UserService userService;

    @InjectMocks
    private UserController userController;

    private ObjectMapper objectMapper = new ObjectMapper().registerModule(new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule());
    private UserResponseDTO sampleResponse;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(userController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        sampleResponse = new UserResponseDTO(
                "user-1",
                "Alice",
                "alice@example.com",
                "STUDENT",
                "CS",
                "active",
                List.of(),
                LocalDateTime.now()
        );
    }

    @Test
    void testGetAllUsers() throws Exception {
        when(userService.getAllUsers()).thenReturn(List.of(sampleResponse));

        mockMvc.perform(get("/api/v1/users"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].name").value("Alice"));
    }

    @Test
    void testGetUserByIdSuccess() throws Exception {
        when(userService.getUserById("user-1")).thenReturn(sampleResponse);

        mockMvc.perform(get("/api/v1/users/user-1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userId").value("user-1"))
                .andExpect(jsonPath("$.name").value("Alice"));
    }

    @Test
    void testGetUserByIdNotFound() throws Exception {
        when(userService.getUserById("user-99")).thenThrow(new ResourceNotFoundException("User ID: user-99 not found"));

        mockMvc.perform(get("/api/v1/users/user-99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("User ID: user-99 not found"));
    }

    @Test
    void testAddUser() throws Exception {
        UserRequestDTO requestDTO = new UserRequestDTO("Alice", "alice@example.com", "password", "STUDENT", "CS", "active");
        when(userService.insertUser(any(UserRequestDTO.class))).thenReturn(sampleResponse);

        mockMvc.perform(post("/api/v1/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestDTO)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.userId").value("user-1"));
    }

    @Test
    void testUpdateUser() throws Exception {
        UserRequestDTO requestDTO = new UserRequestDTO("Alice Updated", "alice@example.com", "password", "STAFF", "CS", "active");
        UserResponseDTO updatedResponse = new UserResponseDTO("user-1", "Alice Updated", "alice@example.com", "STAFF", "CS", "active", List.of(), LocalDateTime.now());

        when(userService.updateUser(eq("user-1"), any(UserRequestDTO.class))).thenReturn(updatedResponse);

        mockMvc.perform(put("/api/v1/users/user-1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestDTO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Alice Updated"))
                .andExpect(jsonPath("$.role").value("STAFF"));
    }

    @Test
    void testUpdateRole() throws Exception {
        UserResponseDTO updatedResponse = new UserResponseDTO("user-1", "Alice", "alice@example.com", "ADMIN", "CS", "active", List.of(), LocalDateTime.now());
        when(userService.updateRole("user-1", "ADMIN")).thenReturn(updatedResponse);

        mockMvc.perform(patch("/api/v1/users/user-1/role").param("role", "ADMIN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("ADMIN"));
    }

    @Test
    void testDeleteUser() throws Exception {
        doNothing().when(userService).deleteUser("user-1");

        mockMvc.perform(delete("/api/v1/users/user-1"))
                .andExpect(status().isNoContent());

        verify(userService).deleteUser("user-1");
    }
}
