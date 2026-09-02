package com.agco.backend.mapper;

import com.agco.backend.dto.request.CommodityRequest;
import com.agco.backend.dto.response.CommodityResponse;
import com.agco.backend.entity.Commodity;

import java.math.BigDecimal;

public class CommodityMapper {

    private CommodityMapper() {
    }

    public static Commodity toEntity(CommodityRequest request) {
        if (request == null) {
            return null;
        }

        Commodity commodity = new Commodity();
        commodity.setCommodityCode(request.getCommodityCode());
        commodity.setName(request.getName());
        commodity.setCategory(request.getCategory());
        commodity.setUnitOfMeasure(request.getUnitOfMeasure());
        commodity.setMinimumSupportPrice(request.getMinimumSupportPrice() != null ? BigDecimal.valueOf(request.getMinimumSupportPrice()) : null);
        commodity.setMarketPrice(request.getMarketPrice() != null ? BigDecimal.valueOf(request.getMarketPrice()) : null);
        commodity.setDescription(request.getDescription());
        commodity.setStatus(request.getStatus());

        return commodity;
    }

    public static CommodityResponse toResponse(Commodity entity) {
        if (entity == null) {
            return null;
        }

        Double minimumSupportPrice = entity.getMinimumSupportPrice() != null ? entity.getMinimumSupportPrice().doubleValue() : null;
        Double marketPrice = entity.getMarketPrice() != null ? entity.getMarketPrice().doubleValue() : null;

        return CommodityResponse.builder()
                .id(entity.getId())
                .commodityCode(entity.getCommodityCode())
                .name(entity.getName())
                .category(entity.getCategory())
                .unitOfMeasure(entity.getUnitOfMeasure())
                .minimumSupportPrice(minimumSupportPrice)
                .marketPrice(marketPrice)
                .description(entity.getDescription())
                .status(entity.getStatus())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
