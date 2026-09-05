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
public class CollectionCenterRequest {

    @NotBlank(message = "Center code is required")
    private String centerCode;

    @NotBlank(message = "Center name is required")
    private String name;

    private String location;

    @PositiveOrZero(message = "Capacity must be positive or zero")
    private Double capacity;

    private String contactPerson;

    private String contactNumber;

    private String status;

    private String remarks;
}
