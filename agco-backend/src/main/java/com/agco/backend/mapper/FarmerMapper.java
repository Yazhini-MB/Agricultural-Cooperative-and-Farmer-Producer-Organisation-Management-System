package com.agco.backend.mapper;

import com.agco.backend.dto.request.FarmerRequest;
import com.agco.backend.dto.response.FarmerResponse;
import com.agco.backend.entity.Farmer;
import com.agco.backend.entity.Member;

import java.math.BigDecimal;

public class FarmerMapper {

    private FarmerMapper() {
    }

    public static Farmer toEntity(FarmerRequest request, Member member) {
        if (request == null) {
            return null;
        }

        Farmer farmer = new Farmer();
        farmer.setMember(member);
        farmer.setAadhaarNumber(request.getAadhaarNumber());
        farmer.setBankAccountNumber(request.getBankAccountNumber());
        farmer.setIfscCode(request.getIfscCode());
        farmer.setSoilType(request.getSoilType());
        farmer.setIrrigationType(request.getIrrigationType());
        farmer.setPrimaryCrop(request.getPrimaryCrop());
        farmer.setAnnualIncome(request.getAnnualIncome() != null ? BigDecimal.valueOf(request.getAnnualIncome()) : null);

        return farmer;
    }

    public static FarmerResponse toResponse(Farmer farmer) {
        if (farmer == null) {
            return null;
        }

        Long memberId = farmer.getMember() != null ? farmer.getMember().getId() : null;
        String memberName = farmer.getMember() != null ? farmer.getMember().getName() : null;
        Double annualIncome = farmer.getAnnualIncome() != null ? farmer.getAnnualIncome().doubleValue() : null;

        return new FarmerResponse(
                farmer.getId(),
                memberId,
                memberName,
                farmer.getAadhaarNumber(),
                farmer.getBankAccountNumber(),
                farmer.getIfscCode(),
                farmer.getSoilType(),
                farmer.getIrrigationType(),
                farmer.getPrimaryCrop(),
                annualIncome,
                farmer.getCreatedAt(),
                farmer.getUpdatedAt()
        );
    }
}
