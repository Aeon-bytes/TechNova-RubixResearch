package com.rubixresearch.security;

import com.rubixresearch.users.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;
    private User testUser;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService("my-super-secret-key-that-is-very-long-and-secure-12345", 3600);
        testUser = new User("John Doe", "john.doe@example.com", "password123", "STUDENT", "CS", "active");
        testUser.setUserId("user-123");
    }

    @Test
    void testGenerateTokenAndExtractUsername() {
        String token = jwtService.generateToken(testUser);
        assertNotNull(token);
        assertTrue(token.split("\\.").length == 3);

        String username = jwtService.extractUsername(token);
        assertEquals("john.doe@example.com", username);
    }

    @Test
    void testIsTokenValidSuccess() {
        String token = jwtService.generateToken(testUser);
        assertTrue(jwtService.isTokenValid(token, "john.doe@example.com"));
    }

    @Test
    void testIsTokenValidInvalidUsername() {
        String token = jwtService.generateToken(testUser);
        assertFalse(jwtService.isTokenValid(token, "wrong.email@example.com"));
    }

    @Test
    void testIsTokenValidExpiredToken() {
        JwtService shortLivedJwtService = new JwtService("my-super-secret-key-that-is-very-long-and-secure-12345", -10);
        String token = shortLivedJwtService.generateToken(testUser);
        assertFalse(shortLivedJwtService.isTokenValid(token, "john.doe@example.com"));
    }

    @Test
    void testIsTokenValidMalformedToken() {
        assertFalse(jwtService.isTokenValid("invalid.token.str", "john.doe@example.com"));
        assertFalse(jwtService.isTokenValid("invalid-token", "john.doe@example.com"));
    }
}
