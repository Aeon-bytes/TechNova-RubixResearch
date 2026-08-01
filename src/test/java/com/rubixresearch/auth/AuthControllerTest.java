package com.rubixresearch.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.rubixresearch.auth.dto.AuthRequestDTO;
import com.rubixresearch.auth.dto.RegisterRequestDTO;
import com.rubixresearch.exception.GlobalExceptionHandler;
import com.rubixresearch.security.JwtService;
import com.rubixresearch.users.User;
import com.rubixresearch.users.UserRepo;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    private MockMvc mockMvc;

    @Mock
    private UserRepo userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthController authController;

    private ObjectMapper objectMapper = new ObjectMapper().registerModule(new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule());

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(authController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void testRegisterSuccess() throws Exception {
        RegisterRequestDTO registerDTO = new RegisterRequestDTO("Bob", "bob@example.com", "password123", "STUDENT", "CS");
        User savedUser = new User("Bob", "bob@example.com", "encoded_pwd", "STUDENT", "CS", "active");
        savedUser.setUserId("user-bob");

        when(userRepository.existsByMail("bob@example.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("encoded_pwd");
        when(userRepository.save(any(User.class))).thenReturn(savedUser);
        when(jwtService.generateToken(any(User.class))).thenReturn("jwt-token-xyz");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerDTO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.accessToken").value("jwt-token-xyz"))
                .andExpect(jsonPath("$.user.name").value("Bob"));
    }

    @Test
    void testRegisterDuplicateEmail() throws Exception {
        RegisterRequestDTO registerDTO = new RegisterRequestDTO("Bob", "bob@example.com", "password123", "STUDENT", "CS");
        when(userRepository.existsByMail("bob@example.com")).thenReturn(true);

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerDTO)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Email already in use"));
    }

    @Test
    void testLoginSuccess() throws Exception {
        AuthRequestDTO authDTO = new AuthRequestDTO("bob@example.com", "password123");
        User existingUser = new User("Bob", "bob@example.com", "encoded_pwd", "STUDENT", "CS", "active");
        existingUser.setUserId("user-bob");

        when(userRepository.findByMail("bob@example.com")).thenReturn(Optional.of(existingUser));
        when(jwtService.generateToken(existingUser)).thenReturn("jwt-token-xyz");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(authDTO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").value("jwt-token-xyz"))
                .andExpect(jsonPath("$.user.mail").value("bob@example.com"));

        verify(authenticationManager).authenticate(any(UsernamePasswordAuthenticationToken.class));
    }
}
