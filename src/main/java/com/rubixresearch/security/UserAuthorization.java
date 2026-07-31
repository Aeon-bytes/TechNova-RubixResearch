package com.rubixresearch.security;

import com.rubixresearch.users.UserRepo;
import org.springframework.stereotype.Component;

@Component("userAuthorization")
public class UserAuthorization {
    private final UserRepo userRepo;

    public UserAuthorization(UserRepo userRepo) {
        this.userRepo = userRepo;
    }

    public boolean isSelf(String userId, String authenticatedMail) {
        return userRepo.findById(userId)
                .map(user -> user.getMail().equals(authenticatedMail))
                .orElse(false);
    }
}
