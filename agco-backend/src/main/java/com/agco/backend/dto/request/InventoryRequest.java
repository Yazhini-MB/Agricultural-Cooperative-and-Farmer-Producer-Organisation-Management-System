package com.agco.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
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
public class InventoryRequest {

    @NotBlank(message = "Item code is required")
    private String itemCode;

    @NotBlank(message = "Crop name is required")
    private String cropName;

    @NotNull(message = "Warehouse ID is required")
    private Long warehouseId;

    @NotNull(message = "Quantity is required")
    @PositiveOrZero(message = "Quantity must be greater than or equal to zero")
    private Double quantity;

    private String unitOfMeasure;

    @PositiveOrZero(message = "Reorder level must be greater than or equal to zero")
    private Double reorderLevel;

    private String remarks;
}
