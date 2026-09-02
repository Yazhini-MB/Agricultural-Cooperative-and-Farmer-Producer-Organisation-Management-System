package com.agco.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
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
public class LandHoldingRequest {

    @NotNull(message = "Member ID is required")
    private Long memberId;

    @NotBlank(message = "Survey number is required")
    private String surveyNumber;

    private String passbookNumber;

    @NotNull(message = "Area in acres is required")
    @Positive(message = "Area in acres must be greater than zero")
    private Double areaInAcres;

    @PositiveOrZero(message = "Cultivable area must be positive or zero")
    private Double cultivableArea;

    private String irrigationType;

    private String soilType;

    private String ownershipType;

    private String location;

    private String district;

    private String state;

    private String pincode;

    private String remarks;
}
