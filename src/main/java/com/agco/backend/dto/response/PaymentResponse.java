package com.agco.backend.dto.response;

import com.agco.backend.enums.PaymentStatus;
import com.agco.backend.enums.TransactionType;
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
public class PaymentResponse {

    private Long id;
    private String paymentReference;
    private Long memberId;
    private String memberName;
    private Double amount;
    private TransactionType type;
    private String paymentMode;
    private PaymentStatus paymentStatus;
    private LocalDateTime paymentDate;
    private Long referenceId;
    private String referenceType;
    private String remarks;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
