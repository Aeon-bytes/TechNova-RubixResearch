package com.rubixresearch.users;

public enum UserRole {
    STUDENT,
    STAFF,
    ADMIN;

    public static UserRole from(String value) {
        if (value == null || value.isBlank()) {
            return STUDENT;
        }
        return UserRole.valueOf(value.trim().toUpperCase());
    }
}
