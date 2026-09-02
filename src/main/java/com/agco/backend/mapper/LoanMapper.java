package com.agco.backend.mapper;

import com.agco.backend.dto.request.LoanRequest;
import com.agco.backend.dto.response.LoanResponse;
import com.agco.backend.entity.Loan;

import java.math.BigDecimal;

public class LoanMapper {

    private LoanMapper() {
    }

    public static Loan toEntity(LoanRequest request) {
        if (request == null) {
            return null;
        }

        Loan loan = new Loan();
        loan.setLoanNumber(request.getLoanNumber());
        loan.setLoanType(request.getLoanType());
        loan.setPrincipalAmount(request.getPrincipalAmount() != null ? BigDecimal.valueOf(request.getPrincipalAmount()) : null);
        loan.setInterestRate(request.getInterestRate() != null ? BigDecimal.valueOf(request.getInterestRate()) : null);
        loan.setTenureMonths(request.getTenureMonths());
        loan.setDisbursedAmount(request.getDisbursedAmount() != null ? BigDecimal.valueOf(request.getDisbursedAmount()) : null);
        loan.setOutstandingAmount(request.getOutstandingAmount() != null ? BigDecimal.valueOf(request.getOutstandingAmount()) : null);
        loan.setStatus(request.getStatus());
        loan.setApplicationDate(request.getApplicationDate());
        loan.setDisbursementDate(request.getDisbursementDate());
        loan.setRemarks(request.getRemarks());

        return loan;
    }

    public static LoanResponse toResponse(Loan entity) {
        if (entity == null) {
            return null;
        }

        Long memberId = entity.getMember() != null ? entity.getMember().getId() : null;
        String memberName = entity.getMember() != null ? entity.getMember().getName() : null;
        Double principalAmount = entity.getPrincipalAmount() != null ? entity.getPrincipalAmount().doubleValue() : null;
        Double interestRate = entity.getInterestRate() != null ? entity.getInterestRate().doubleValue() : null;
        Double disbursedAmount = entity.getDisbursedAmount() != null ? entity.getDisbursedAmount().doubleValue() : null;
        Double outstandingAmount = entity.getOutstandingAmount() != null ? entity.getOutstandingAmount().doubleValue() : null;

        return LoanResponse.builder()
                .id(entity.getId())
                .loanNumber(entity.getLoanNumber())
                .memberId(memberId)
                .memberName(memberName)
                .loanType(entity.getLoanType())
                .principalAmount(principalAmount)
                .interestRate(interestRate)
                .tenureMonths(entity.getTenureMonths())
                .disbursedAmount(disbursedAmount)
                .outstandingAmount(outstandingAmount)
                .status(entity.getStatus())
                .applicationDate(entity.getApplicationDate())
                .disbursementDate(entity.getDisbursementDate())
                .remarks(entity.getRemarks())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
