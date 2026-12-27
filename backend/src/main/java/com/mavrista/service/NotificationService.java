package com.mavrista.service;

import com.mavrista.model.Notification;
import com.mavrista.model.User;
import com.mavrista.repository.NotificationRepository;
import com.mavrista.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Set;

@Service
public class NotificationService {

    private static final Set<String> ADMIN_ROLES = Set.of("ROLE_SUPER_ADMIN", "ROLE_ADMIN", "ROLE_TRAINER");

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public void notifyAdmins(String title, String message, String type, String link) {
        List<User> admins = userRepository.findDistinctByRolesNameInAndActiveTrue(ADMIN_ROLES);
        for (User admin : admins) {
            createNotification(admin, title, message, type, link);
        }
    }

    @Transactional
    public void createNotification(User recipient, String title, String message, String type, String link) {
        if (recipient == null) return;
        Notification n = new Notification();
        n.setRecipient(recipient);
        n.setTitle(title);
        n.setMessage(message);
        n.setType(type != null ? type : "INFO");
        n.setLink(link);
        notificationRepository.save(n);
    }
}
