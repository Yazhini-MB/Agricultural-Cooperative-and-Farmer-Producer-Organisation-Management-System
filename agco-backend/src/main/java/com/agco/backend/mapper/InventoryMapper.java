package com.agco.backend.mapper;

import com.agco.backend.dto.request.InventoryRequest;
import com.agco.backend.dto.response.InventoryResponse;
import com.agco.backend.entity.Inventory;

import java.math.BigDecimal;

public class InventoryMapper {

    private InventoryMapper() {
    }

    public static Inventory toEntity(InventoryRequest request) {
        if (request == null) {
            return null;
        }

        Inventory inventory = new Inventory();
        inventory.setItemCode(request.getItemCode());
        inventory.setCropName(request.getCropName());
        inventory.setQuantity(request.getQuantity() != null ? BigDecimal.valueOf(request.getQuantity()) : null);
        inventory.setUnitOfMeasure(request.getUnitOfMeasure());
        inventory.setReorderLevel(request.getReorderLevel() != null ? BigDecimal.valueOf(request.getReorderLevel()) : null);
        inventory.setRemarks(request.getRemarks());

        return inventory;
    }

    public static InventoryResponse toResponse(Inventory entity) {
        if (entity == null) {
            return null;
        }

        InventoryResponse response = new InventoryResponse();
        response.setId(entity.getId());
        response.setItemCode(entity.getItemCode());
        response.setCropName(entity.getCropName());
        if (entity.getWarehouse() != null) {
            response.setWarehouseId(entity.getWarehouse().getId());
            response.setWarehouseName(entity.getWarehouse().getName());
        }
        response.setQuantity(entity.getQuantity() != null ? entity.getQuantity().doubleValue() : null);
        response.setUnitOfMeasure(entity.getUnitOfMeasure());
        response.setReorderLevel(entity.getReorderLevel() != null ? entity.getReorderLevel().doubleValue() : null);
        response.setLastRestockedAt(entity.getLastRestockedAt());
        response.setRemarks(entity.getRemarks());
        response.setCreatedAt(entity.getCreatedAt());
        response.setUpdatedAt(entity.getUpdatedAt());

        return response;
    }
}
