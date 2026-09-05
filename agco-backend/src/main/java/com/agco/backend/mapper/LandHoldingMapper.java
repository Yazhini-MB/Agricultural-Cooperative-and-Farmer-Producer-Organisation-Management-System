package com.agco.backend.mapper;

import com.agco.backend.dto.request.LandHoldingRequest;
import com.agco.backend.dto.response.LandHoldingResponse;
import com.agco.backend.entity.LandHolding;

import java.math.BigDecimal;

public class LandHoldingMapper {

    private LandHoldingMapper() {
    }

    public static LandHolding toEntity(LandHoldingRequest request) {
        if (request == null) {
            return null;
        }

        LandHolding landHolding = new LandHolding();
        landHolding.setSurveyNumber(request.getSurveyNumber());
        landHolding.setPassbookNumber(request.getPassbookNumber());
        landHolding.setAreaInAcres(request.getAreaInAcres() != null ? BigDecimal.valueOf(request.getAreaInAcres()) : null);
        landHolding.setCultivableArea(request.getCultivableArea() != null ? BigDecimal.valueOf(request.getCultivableArea()) : null);
        landHolding.setIrrigationType(request.getIrrigationType());
        landHolding.setSoilType(request.getSoilType());
        landHolding.setOwnershipType(request.getOwnershipType());
        landHolding.setLocation(request.getLocation());
        landHolding.setDistrict(request.getDistrict());
        landHolding.setState(request.getState());
        landHolding.setPincode(request.getPincode());
        landHolding.setRemarks(request.getRemarks());

        return landHolding;
    }

    public static LandHoldingResponse toResponse(LandHolding entity) {
        if (entity == null) {
            return null;
        }

        Long memberId = entity.getMember() != null ? entity.getMember().getId() : null;
        String memberName = entity.getMember() != null ? entity.getMember().getName() : null;
        Double areaInAcres = entity.getAreaInAcres() != null ? entity.getAreaInAcres().doubleValue() : null;
        Double cultivableArea = entity.getCultivableArea() != null ? entity.getCultivableArea().doubleValue() : null;

        return LandHoldingResponse.builder()
                .id(entity.getId())
                .memberId(memberId)
                .memberName(memberName)
                .surveyNumber(entity.getSurveyNumber())
                .passbookNumber(entity.getPassbookNumber())
                .areaInAcres(areaInAcres)
                .cultivableArea(cultivableArea)
                .irrigationType(entity.getIrrigationType())
                .soilType(entity.getSoilType())
                .ownershipType(entity.getOwnershipType())
                .location(entity.getLocation())
                .district(entity.getDistrict())
                .state(entity.getState())
                .pincode(entity.getPincode())
                .remarks(entity.getRemarks())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
