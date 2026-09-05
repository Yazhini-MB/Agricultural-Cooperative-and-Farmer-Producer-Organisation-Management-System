package com.agco.backend.dto.request;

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
public class ShareCapitalRequest {

    @NotBlank(message = "Transaction number is required")
    private String transactionNumber;

    @NotNull(message = "Member ID is required")
    private Long memberId;

    @NotNull(message = "Number of shares is required")
    @Positive(message = "Number of shares must be greater than zero")
    private Integer numberOfShares;

    @NotNull(message = "Share price is required")
    @Positive(message = "Share price must be greater than zero")
    private Double sharePrice;

    @NotNull(message = "Total amount is required")
    @Positive(message = "Total amount must be greater than zero")
    private Double totalAmount;

    private LocalDate transactionDate;

    private String paymentMode;

    private String remarks;
}
