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
public class LandHoldingResponse {

    private Long id;
    private Long memberId;
    private String memberName;
    private String surveyNumber;
    private String passbookNumber;
    private Double areaInAcres;
    private Double cultivableArea;
    private String irrigationType;
    private String soilType;
    private String ownershipType;
    private String location;
    private String district;
    private String state;
    private String pincode;
    private String remarks;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
