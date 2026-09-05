package com.agco.backend.dto.response;

import com.agco.backend.enums.PaymentStatus;
import com.agco.backend.enums.ProcurementGrade;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProcurementResponse {

    private Long id;
    private String procurementNumber;
    private Long memberId;
    private String memberName;
    private String cropName;
    private Double quantity;
    private Double unitPrice;
    private Double totalAmount;
    private ProcurementGrade grade;
    private PaymentStatus paymentStatus;
    private LocalDate procurementDate;
    private String remarks;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
