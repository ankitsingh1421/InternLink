package com.internship.service;

import com.internship.dto.response.PagedResponse;
import com.internship.entity.Notification;
import com.internship.entity.User;

public interface NotificationService {
    void createNotification(User user, String title, String message,
                            Notification.NotificationType type, String actionUrl);
    PagedResponse<Notification> getUserNotifications(Long userId, int page, int size);
    void markAllRead(Long userId);
    long getUnreadCount(Long userId);
}
