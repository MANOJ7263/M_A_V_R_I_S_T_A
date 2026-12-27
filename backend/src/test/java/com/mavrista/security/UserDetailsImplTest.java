package com.mavrista.security;

import com.mavrista.model.Permission;
import com.mavrista.model.Role;
import com.mavrista.model.User;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.GrantedAuthority;
import java.util.Set;
import java.util.stream.Collectors;
import static org.junit.jupiter.api.Assertions.*;

class UserDetailsImplTest {

    @Test
    void buildMapsRolesAndPrefixedPermissions() {
        Permission reviewPerm = new Permission("APPLICATION_REVIEW", "Review applications");
        Role hrRole = new Role("ROLE_HR_MANAGER");
        hrRole.setPermissions(Set.of(reviewPerm));

        User user = new User("hr@mavrista.com", "hashed", "Priya", "Sharma");
        user.setId("u-1");
        user.setRoles(Set.of(hrRole));

        UserDetailsImpl details = UserDetailsImpl.build(user);
        Set<String> authNames = details.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toSet());

        assertTrue(authNames.contains("ROLE_HR_MANAGER"));
        assertTrue(authNames.contains("PERM_APPLICATION_REVIEW"));
        assertEquals(Set.of("ROLE_HR_MANAGER"), Set.copyOf(details.getRoleNames()));
        assertEquals(Set.of("APPLICATION_REVIEW"), Set.copyOf(details.getPermissionNames()));
        assertTrue(details.isEnabled());
    }
}
