package com.agco.backend.mapper;

import com.agco.backend.dto.request.WarehouseRequest;
import com.agco.backend.dto.response.WarehouseResponse;
import com.agco.backend.entity.Warehouse;

import java.math.BigDecimal;

public class WarehouseMapper {

    private WarehouseMapper() {
    }

    public static Warehouse toEntity(WarehouseRequest request) {
        if (request == null) {
            return null;
        }

        Warehouse warehouse = new Warehouse();
        warehouse.setWarehouseCode(request.getWarehouseCode());
        warehouse.setName(request.getName());
        warehouse.setLocation(request.getLocation());
        warehouse.setCapacity(request.getCapacity() != null ? BigDecimal.valueOf(request.getCapacity()) : null);
        warehouse.setCurrentStock(request.getCurrentStock() != null ? BigDecimal.valueOf(request.getCurrentStock()) : BigDecimal.ZERO);
        warehouse.setManagerName(request.getManagerName());
        warehouse.setContactNumber(request.getContactNumber());
        warehouse.setStatus(request.getStatus());

        return warehouse;
    }

    public static WarehouseResponse toResponse(Warehouse entity) {
        if (entity == null) {
            return null;
        }

        Double capacity = entity.getCapacity() != null ? entity.getCapacity().doubleValue() : null;
        Double currentStock = entity.getCurrentStock() != null ? entity.getCurrentStock().doubleValue() : null;

        return WarehouseResponse.builder()
                .id(entity.getId())
                .warehouseCode(entity.getWarehouseCode())
                .name(entity.getName())
                .location(entity.getLocation())
                .capacity(capacity)
                .currentStock(currentStock)
                .managerName(entity.getManagerName())
                .contactNumber(entity.getContactNumber())
                .status(entity.getStatus())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
