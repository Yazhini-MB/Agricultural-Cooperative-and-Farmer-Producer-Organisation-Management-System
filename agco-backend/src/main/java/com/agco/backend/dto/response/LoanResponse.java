package com.agco.backend.dto.response;

import com.agco.backend.enums.LoanStatus;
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
public class LoanResponse {

    private Long id;
    private String loanNumber;
    private Long memberId;
    private String memberName;
    private String loanType;
    private Double principalAmount;
    private Double interestRate;
    private Integer tenureMonths;
    private Double disbursedAmount;
    private Double outstandingAmount;
    private LoanStatus status;
    private LocalDate applicationDate;
    private LocalDate disbursementDate;
    private String remarks;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
