package com.agco.backend.mapper;

import com.agco.backend.dto.request.UserRequest;
import com.agco.backend.dto.response.UserResponse;
import com.agco.backend.entity.User;

public class UserMapper {

    private UserMapper() {
    }

    public static User toEntity(UserRequest request) {
        if (request == null) {
            return null;
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPasswordHash(request.getPassword());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setRole(request.getRole());
        user.setIsActive(request.getIsActive());

        return user;
    }

    public static UserResponse toResponse(User entity) {
        if (entity == null) {
            return null;
        }

        return UserResponse.builder()
                .id(entity.getId())
                .name(entity.getName())
                .email(entity.getEmail())
                .phoneNumber(entity.getPhoneNumber())
                .role(entity.getRole())
                .isActive(entity.getIsActive())
                .createdDate(entity.getCreatedDate())
                .lastLogin(entity.getLastLogin())
                .build();
    }
}
