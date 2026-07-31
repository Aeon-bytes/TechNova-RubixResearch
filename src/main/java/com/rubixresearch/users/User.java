package com.rubixresearch.users;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Getter
@Setter
@NoArgsConstructor
@Document(collection = "users")
public class User {
    @Id
    private String userId;

    @NotBlank
    private String name;

    @NotBlank
    @Email
    private String mail;

    @NotBlank
    private String password;

    private String role;       // admin, faculty, student, reviewer
    private String department;
    private String status;     // active, inactive
    private List<String> savedPaperIds = new ArrayList<>();
    private LocalDateTime createdAt = LocalDateTime.now();

    public User(String name, String mail, String password, String role, String department, String status) {
        this.name = name;
        this.mail = mail;
        this.password = password;
        this.role = role;
        this.department = department;
        this.status = status;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof User user)) return false;
        return userId != null && Objects.equals(userId, user.userId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(userId);
    }
}
