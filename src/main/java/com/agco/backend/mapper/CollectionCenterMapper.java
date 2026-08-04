package com.agco.backend.mapper;

import com.agco.backend.dto.request.CollectionCenterRequest;
import com.agco.backend.dto.response.CollectionCenterResponse;
import com.agco.backend.entity.CollectionCenter;

import java.math.BigDecimal;

public class CollectionCenterMapper {

    private CollectionCenterMapper() {
    }

    public static CollectionCenter toEntity(CollectionCenterRequest request) {
        if (request == null) {
            return null;
        }

        CollectionCenter collectionCenter = new CollectionCenter();
        collectionCenter.setCenterCode(request.getCenterCode());
        collectionCenter.setName(request.getName());
        collectionCenter.setLocation(request.getLocation());
        collectionCenter.setCapacity(request.getCapacity() != null ? BigDecimal.valueOf(request.getCapacity()) : null);
        collectionCenter.setContactPerson(request.getContactPerson());
        collectionCenter.setContactNumber(request.getContactNumber());
        collectionCenter.setStatus(request.getStatus());
        collectionCenter.setRemarks(request.getRemarks());

        return collectionCenter;
    }

    public static CollectionCenterResponse toResponse(CollectionCenter entity) {
        if (entity == null) {
            return null;
        }

        Double capacity = entity.getCapacity() != null ? entity.getCapacity().doubleValue() : null;

        return CollectionCenterResponse.builder()
                .id(entity.getId())
                .centerCode(entity.getCenterCode())
                .name(entity.getName())
                .location(entity.getLocation())
                .capacity(capacity)
                .contactPerson(entity.getContactPerson())
                .contactNumber(entity.getContactNumber())
                .status(entity.getStatus())
                .remarks(entity.getRemarks())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
