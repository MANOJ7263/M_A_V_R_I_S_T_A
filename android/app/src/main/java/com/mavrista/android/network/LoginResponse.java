package com.mavrista.android.network;

import java.util.List;

public class LoginResponse {
    private String token;
    private String id;
    private String email;
    private String firstName;
    private String lastName;
    private List<String> roles;
    private boolean profileCompleted;

    public String getToken() {
        return token;
    }

    public String getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public List<String> getRoles() {
        return roles;
    }

    public boolean isProfileCompleted() {
        return profileCompleted;
    }
}
