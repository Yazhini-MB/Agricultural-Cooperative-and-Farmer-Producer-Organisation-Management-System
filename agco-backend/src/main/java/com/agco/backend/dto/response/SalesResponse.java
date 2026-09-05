package com.agco.backend.dto.response;

import com.agco.backend.enums.BuyerType;
import com.agco.backend.enums.PaymentStatus;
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
public class SalesResponse {

    private Long id;
    private String orderNumber;
    private String buyerName;
    private BuyerType buyerType;
    private String cropName;
    private Double quantity;
    private Double unitPrice;
    private Double totalAmount;
    private Long warehouseId;
    private String warehouseName;
    private PaymentStatus paymentStatus;
    private LocalDate orderDate;
    private String remarks;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
