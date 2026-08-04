package com.agco.backend.mapper;

import com.agco.backend.dto.request.PaymentRequest;
import com.agco.backend.dto.response.PaymentResponse;
import com.agco.backend.entity.Payment;

import java.math.BigDecimal;

public class PaymentMapper {

    private PaymentMapper() {
    }

    public static Payment toEntity(PaymentRequest request) {
        if (request == null) {
            return null;
        }

        Payment payment = new Payment();
        payment.setPaymentReference(request.getPaymentReference());
        payment.setAmount(request.getAmount() != null ? BigDecimal.valueOf(request.getAmount()) : null);
        payment.setType(request.getType());
        payment.setPaymentMode(request.getPaymentMode());
        payment.setPaymentStatus(request.getPaymentStatus());
        payment.setPaymentDate(request.getPaymentDate());
        payment.setReferenceId(request.getReferenceId());
        payment.setReferenceType(request.getReferenceType());
        payment.setRemarks(request.getRemarks());

        return payment;
    }

    public static PaymentResponse toResponse(Payment entity) {
        if (entity == null) {
            return null;
        }

        Long memberId = entity.getMember() != null ? entity.getMember().getId() : null;
        String memberName = entity.getMember() != null ? entity.getMember().getName() : null;
        Double amount = entity.getAmount() != null ? entity.getAmount().doubleValue() : null;

        return PaymentResponse.builder()
                .id(entity.getId())
                .paymentReference(entity.getPaymentReference())
                .memberId(memberId)
                .memberName(memberName)
                .amount(amount)
                .type(entity.getType())
                .paymentMode(entity.getPaymentMode())
                .paymentStatus(entity.getPaymentStatus())
                .paymentDate(entity.getPaymentDate())
                .referenceId(entity.getReferenceId())
                .referenceType(entity.getReferenceType())
                .remarks(entity.getRemarks())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
