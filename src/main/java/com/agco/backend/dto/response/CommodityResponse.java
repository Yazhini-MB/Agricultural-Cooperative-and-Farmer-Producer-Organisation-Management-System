package com.agco.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CommodityResponse {

    private Long id;
    private String commodityCode;
    private String name;
    private String category;
    private String unitOfMeasure;
    private Double minimumSupportPrice;
    private Double marketPrice;
    private String description;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
