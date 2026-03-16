package com.internship.dto.response;

import com.internship.entity.User;
import lombok.*;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String email;
    private String fullName;
    private User.Role role;
    private String phone;
    private String profilePicture;
    private boolean enabled;
    private LocalDateTime createdAt;
}
