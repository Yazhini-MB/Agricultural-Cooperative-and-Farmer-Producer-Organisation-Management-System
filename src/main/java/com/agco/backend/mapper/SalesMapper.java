package com.agco.backend.mapper;

import com.agco.backend.dto.request.SalesRequest;
import com.agco.backend.dto.response.SalesResponse;
import com.agco.backend.entity.Sales;

import java.math.BigDecimal;

public class SalesMapper {

    private SalesMapper() {
    }

    public static Sales toEntity(SalesRequest request) {
        if (request == null) {
            return null;
        }

        Sales sales = new Sales();
        sales.setOrderNumber(request.getOrderNumber());
        sales.setBuyerName(request.getBuyerName());
        sales.setBuyerType(request.getBuyerType());
        sales.setCropName(request.getCropName());
        sales.setQuantity(request.getQuantity() != null ? BigDecimal.valueOf(request.getQuantity()) : null);
        sales.setUnitPrice(request.getUnitPrice() != null ? BigDecimal.valueOf(request.getUnitPrice()) : null);
        sales.setTotalAmount(request.getTotalAmount() != null ? BigDecimal.valueOf(request.getTotalAmount()) : null);
        sales.setPaymentStatus(request.getPaymentStatus());
        sales.setOrderDate(request.getOrderDate());
        sales.setRemarks(request.getRemarks());

        return sales;
    }

    public static SalesResponse toResponse(Sales entity) {
        if (entity == null) {
            return null;
        }

        Long warehouseId = entity.getWarehouse() != null ? entity.getWarehouse().getId() : null;
        String warehouseName = entity.getWarehouse() != null ? entity.getWarehouse().getName() : null;
        Double quantity = entity.getQuantity() != null ? entity.getQuantity().doubleValue() : null;
        Double unitPrice = entity.getUnitPrice() != null ? entity.getUnitPrice().doubleValue() : null;
        Double totalAmount = entity.getTotalAmount() != null ? entity.getTotalAmount().doubleValue() : null;

        return SalesResponse.builder()
                .id(entity.getId())
                .orderNumber(entity.getOrderNumber())
                .buyerName(entity.getBuyerName())
                .buyerType(entity.getBuyerType())
                .cropName(entity.getCropName())
                .quantity(quantity)
                .unitPrice(unitPrice)
                .totalAmount(totalAmount)
                .warehouseId(warehouseId)
                .warehouseName(warehouseName)
                .paymentStatus(entity.getPaymentStatus())
                .orderDate(entity.getOrderDate())
                .remarks(entity.getRemarks())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
