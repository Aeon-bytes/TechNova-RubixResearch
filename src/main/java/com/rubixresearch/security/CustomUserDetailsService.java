package com.rubixresearch.security;

import com.rubixresearch.users.User;
import com.rubixresearch.users.UserRepo;
import com.rubixresearch.users.UserRole;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomUserDetailsService implements UserDetailsService {
    private final UserRepo userRepo;

    public CustomUserDetailsService(UserRepo userRepo) {
        this.userRepo = userRepo;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        User user = userRepo.findByMail(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        String role = UserRole.from(user.getRole()).name();
        boolean active = !"inactive".equalsIgnoreCase(user.getStatus());
        return new org.springframework.security.core.userdetails.User(
                user.getMail(),
                user.getPassword(),
                active,
                true,
                true,
                true,
                List.of(new SimpleGrantedAuthority("ROLE_" + role))
        );
    }
}
