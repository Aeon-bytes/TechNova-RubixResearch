package com.rubixresearch.auth;

import com.rubixresearch.auth.dto.AuthRequestDTO;
import com.rubixresearch.auth.dto.AuthResponseDTO;
import com.rubixresearch.auth.dto.RegisterRequestDTO;
import com.rubixresearch.security.JwtService;
import com.rubixresearch.users.User;
import com.rubixresearch.users.UserRepo;
import com.rubixresearch.users.UserRole;
import com.rubixresearch.users.dto.UserResponseDTO;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepo userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthController(
            UserRepo userRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponseDTO> register(@Valid @RequestBody RegisterRequestDTO request) {
        if (userRepository.existsByMail(request.mail())) {
            throw new IllegalArgumentException("Email already in use");
        }
        User user = new User(
                request.name(),
                request.mail(),
                passwordEncoder.encode(request.password()),
                UserRole.from(request.role()).name(),
                request.department(),
                "active"
        );
        User saved = userRepository.save(user);
        return ResponseEntity.ok(toAuthResponse(saved));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDTO> login(@Valid @RequestBody AuthRequestDTO request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.mail(), request.password())
        );
        User user = userRepository.findByMail(request.mail())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return ResponseEntity.ok(toAuthResponse(user));
    }

    private AuthResponseDTO toAuthResponse(User user) {
        UserResponseDTO responseDTO = new UserResponseDTO(
                user.getUserId(),
                user.getName(),
                user.getMail(),
                user.getRole(),
                user.getDepartment(),
                user.getStatus(),
                user.getSavedPaperIds(),
                user.getCreatedAt()
        );
        return new AuthResponseDTO("Bearer", jwtService.generateToken(user), responseDTO);
    }
}
