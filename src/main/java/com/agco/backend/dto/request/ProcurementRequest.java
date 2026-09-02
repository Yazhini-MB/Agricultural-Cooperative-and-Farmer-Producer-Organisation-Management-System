package com.agco.backend.dto.request;

import com.agco.backend.enums.PaymentStatus;
import com.agco.backend.enums.ProcurementGrade;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProcurementRequest {

    @NotBlank(message = "Procurement number is required")
    private String procurementNumber;

    @NotNull(message = "Member ID is required")
    private Long memberId;

    @NotBlank(message = "Crop name is required")
    private String cropName;

    @NotNull(message = "Quantity is required")
    @Positive(message = "Quantity must be greater than zero")
    private Double quantity;

    @NotNull(message = "Unit price is required")
    @Positive(message = "Unit price must be greater than zero")
    private Double unitPrice;

    @NotNull(message = "Total amount is required")
    @Positive(message = "Total amount must be greater than zero")
    private Double totalAmount;

    private ProcurementGrade grade;

    private PaymentStatus paymentStatus;

    private LocalDate procurementDate;

    private String remarks;
}
