package com.mavrista.security;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.mavrista.model.Permission;
import com.mavrista.model.Role;
import com.mavrista.model.User;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import java.time.Instant;
import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

public class UserDetailsImpl implements UserDetails {
    private static final long serialVersionUID = 1L;

    private final String id;
    private final String email;
    private final String staffUsername;
    private final String firstName;
    private final String lastName;
    private final boolean active;
    private final boolean nonLocked;
    private final boolean emailVerified;
    private final String mobileNumber;
    private final Instant deletionRequestedAt;
    private final String collegeId;
    private final List<String> roleNames;
    private final List<String> permissionNames;

    @JsonIgnore
    private final String password;

    private final Collection<? extends GrantedAuthority> authorities;

    public UserDetailsImpl(
            String id,
            String email,
            String password,
            String firstName,
            String lastName,
            boolean active,
            boolean nonLocked,
            boolean emailVerified,
            String mobileNumber,
            Instant deletionRequestedAt,
            String collegeId,
            List<String> roleNames,
            List<String> permissionNames,
            Collection<? extends GrantedAuthority> authorities) {
        this(id, email, null, password, firstName, lastName, active, nonLocked, emailVerified,
                mobileNumber, deletionRequestedAt, collegeId, roleNames, permissionNames, authorities);
    }

    public UserDetailsImpl(
            String id,
            String email,
            String staffUsername,
            String password,
            String firstName,
            String lastName,
            boolean active,
            boolean nonLocked,
            boolean emailVerified,
            String mobileNumber,
            Instant deletionRequestedAt,
            String collegeId,
            List<String> roleNames,
            List<String> permissionNames,
            Collection<? extends GrantedAuthority> authorities) {
        this.id = id;
        this.email = email;
        this.staffUsername = staffUsername;
        this.password = password;
        this.firstName = firstName;
        this.lastName = lastName;
        this.active = active;
        this.nonLocked = nonLocked;
        this.emailVerified = emailVerified;
        this.mobileNumber = mobileNumber;
        this.deletionRequestedAt = deletionRequestedAt;
        this.collegeId = collegeId;
        this.roleNames = roleNames;
        this.permissionNames = permissionNames;
        this.authorities = authorities;
    }

    public static UserDetailsImpl build(User user) {
        Set<GrantedAuthority> authorities = new LinkedHashSet<>();
        Set<String> roleNames = new LinkedHashSet<>();
        Set<String> permissionNames = new LinkedHashSet<>();

        for (Role role : user.getRoles()) {
            roleNames.add(role.getName());
            authorities.add(new SimpleGrantedAuthority(role.getName()));
            for (Permission permission : role.getPermissions()) {
                permissionNames.add(permission.getName());
                authorities.add(new SimpleGrantedAuthority("PERM_" + permission.getName()));
            }
        }

        String collegeId = user.getCollege() != null ? user.getCollege().getId() : null;
        boolean isNonLocked = user.getLockedUntil() == null || user.getLockedUntil().isBefore(Instant.now());

        return new UserDetailsImpl(
                user.getId(),
                user.getEmail(),
                user.getStaffUsername(),
                user.getPasswordHash(),
                user.getFirstName(),
                user.getLastName(),
                user.isActive(),
                isNonLocked,
                user.isEmailVerified(),
                user.getMobileNumber(),
                user.getDeletionRequestedAt(),
                collegeId,
                List.copyOf(roleNames),
                List.copyOf(permissionNames),
                List.copyOf(authorities));
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    public String getId() { return id; }
    public String getEmail() { return email; }
    public String getStaffUsername() { return staffUsername; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getCollegeId() { return collegeId; }
    public boolean isEmailVerified() { return emailVerified; }
    public String getMobileNumber() { return mobileNumber; }
    public Instant getDeletionRequestedAt() { return deletionRequestedAt; }
    public List<String> getRoleNames() { return roleNames; }
    public List<String> getPermissionNames() { return permissionNames; }

    @Override
    public String getPassword() { return password; }

    @Override
    public String getUsername() { return email; }

    @Override
    public boolean isAccountNonExpired() { return true; }

    @Override
    public boolean isAccountNonLocked() { return nonLocked; }

    @Override
    public boolean isCredentialsNonExpired() { return true; }

    @Override
    public boolean isEnabled() { return active; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        UserDetailsImpl user = (UserDetailsImpl) o;
        return Objects.equals(id, user.id);
    }

    @Override
    public int hashCode() { return Objects.hash(id); }
}
