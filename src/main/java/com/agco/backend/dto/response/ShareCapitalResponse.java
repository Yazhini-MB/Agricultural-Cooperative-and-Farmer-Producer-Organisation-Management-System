package com.agco.backend.dto.response;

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
public class ShareCapitalResponse {

    private Long id;
    private String transactionNumber;
    private Long memberId;
    private String memberName;
    private Integer numberOfShares;
    private Double sharePrice;
    private Double totalAmount;
    private LocalDate transactionDate;
    private String paymentMode;
    private String remarks;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
