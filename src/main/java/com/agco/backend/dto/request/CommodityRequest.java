package com.agco.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CommodityRequest {

    @NotBlank(message = "Commodity code is required")
    private String commodityCode;

    @NotBlank(message = "Commodity name is required")
    private String name;

    private String category;

    private String unitOfMeasure;

    @PositiveOrZero(message = "Minimum support price must be positive or zero")
    private Double minimumSupportPrice;

    @PositiveOrZero(message = "Market price must be positive or zero")
    private Double marketPrice;

    private String description;

    private String status;
}
