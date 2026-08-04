package com.agco.backend.mapper;

import com.agco.backend.dto.request.ProcurementRequest;
import com.agco.backend.dto.response.ProcurementResponse;
import com.agco.backend.entity.Procurement;

import java.math.BigDecimal;

public class ProcurementMapper {

    private ProcurementMapper() {
    }

    public static Procurement toEntity(ProcurementRequest request) {
        if (request == null) {
            return null;
        }

        Procurement procurement = new Procurement();
        procurement.setProcurementNumber(request.getProcurementNumber());
        procurement.setCropName(request.getCropName());
        procurement.setQuantity(request.getQuantity() != null ? BigDecimal.valueOf(request.getQuantity()) : null);
        procurement.setUnitPrice(request.getUnitPrice() != null ? BigDecimal.valueOf(request.getUnitPrice()) : null);
        procurement.setTotalAmount(request.getTotalAmount() != null ? BigDecimal.valueOf(request.getTotalAmount()) : null);
        procurement.setGrade(request.getGrade());
        procurement.setPaymentStatus(request.getPaymentStatus());
        procurement.setProcurementDate(request.getProcurementDate());
        procurement.setRemarks(request.getRemarks());

        return procurement;
    }

    public static ProcurementResponse toResponse(Procurement entity) {
        if (entity == null) {
            return null;
        }

        Long memberId = entity.getMember() != null ? entity.getMember().getId() : null;
        String memberName = entity.getMember() != null ? entity.getMember().getName() : null;
        Double quantity = entity.getQuantity() != null ? entity.getQuantity().doubleValue() : null;
        Double unitPrice = entity.getUnitPrice() != null ? entity.getUnitPrice().doubleValue() : null;
        Double totalAmount = entity.getTotalAmount() != null ? entity.getTotalAmount().doubleValue() : null;

        return ProcurementResponse.builder()
                .id(entity.getId())
                .procurementNumber(entity.getProcurementNumber())
                .memberId(memberId)
                .memberName(memberName)
                .cropName(entity.getCropName())
                .quantity(quantity)
                .unitPrice(unitPrice)
                .totalAmount(totalAmount)
                .grade(entity.getGrade())
                .paymentStatus(entity.getPaymentStatus())
                .procurementDate(entity.getProcurementDate())
                .remarks(entity.getRemarks())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
