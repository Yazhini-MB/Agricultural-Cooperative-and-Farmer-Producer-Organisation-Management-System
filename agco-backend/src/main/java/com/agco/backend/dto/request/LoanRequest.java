package com.agco.backend.dto.request;

import com.agco.backend.enums.LoanStatus;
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
public class LoanRequest {

    @NotBlank(message = "Loan number is required")
    private String loanNumber;

    @NotNull(message = "Member ID is required")
    private Long memberId;

    private String loanType;

    @NotNull(message = "Principal amount is required")
    @Positive(message = "Principal amount must be greater than zero")
    private Double principalAmount;

    private Double interestRate;

    private Integer tenureMonths;

    private Double disbursedAmount;

    private Double outstandingAmount;

    private LoanStatus status;

    private LocalDate applicationDate;

    private LocalDate disbursementDate;

    private String remarks;
}
