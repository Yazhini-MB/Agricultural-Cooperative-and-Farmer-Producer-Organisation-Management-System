package com.agco.backend.mapper;

import com.agco.backend.dto.request.ShareCapitalRequest;
import com.agco.backend.dto.response.ShareCapitalResponse;
import com.agco.backend.entity.ShareCapital;

import java.math.BigDecimal;

public class ShareCapitalMapper {

    private ShareCapitalMapper() {
    }

    public static ShareCapital toEntity(ShareCapitalRequest request) {
        if (request == null) {
            return null;
        }

        ShareCapital shareCapital = new ShareCapital();
        shareCapital.setTransactionNumber(request.getTransactionNumber());
        shareCapital.setNumberOfShares(request.getNumberOfShares());
        shareCapital.setSharePrice(request.getSharePrice() != null ? BigDecimal.valueOf(request.getSharePrice()) : null);
        shareCapital.setTotalAmount(request.getTotalAmount() != null ? BigDecimal.valueOf(request.getTotalAmount()) : null);
        shareCapital.setTransactionDate(request.getTransactionDate());
        shareCapital.setPaymentMode(request.getPaymentMode());
        shareCapital.setRemarks(request.getRemarks());

        return shareCapital;
    }

    public static ShareCapitalResponse toResponse(ShareCapital entity) {
        if (entity == null) {
            return null;
        }

        Long memberId = entity.getMember() != null ? entity.getMember().getId() : null;
        String memberName = entity.getMember() != null ? entity.getMember().getName() : null;
        Double sharePrice = entity.getSharePrice() != null ? entity.getSharePrice().doubleValue() : null;
        Double totalAmount = entity.getTotalAmount() != null ? entity.getTotalAmount().doubleValue() : null;

        return ShareCapitalResponse.builder()
                .id(entity.getId())
                .transactionNumber(entity.getTransactionNumber())
                .memberId(memberId)
                .memberName(memberName)
                .numberOfShares(entity.getNumberOfShares())
                .sharePrice(sharePrice)
                .totalAmount(totalAmount)
                .transactionDate(entity.getTransactionDate())
                .paymentMode(entity.getPaymentMode())
                .remarks(entity.getRemarks())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
