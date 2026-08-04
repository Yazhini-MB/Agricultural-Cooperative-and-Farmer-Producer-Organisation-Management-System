package com.agco.backend.service.impl;

import com.agco.backend.dto.request.LoanRequest;
import com.agco.backend.dto.response.LoanResponse;
import com.agco.backend.entity.Loan;
import com.agco.backend.entity.Member;
import com.agco.backend.exception.ResourceNotFoundException;
import com.agco.backend.mapper.LoanMapper;
import com.agco.backend.repository.LoanRepository;
import com.agco.backend.repository.MemberRepository;
import com.agco.backend.service.LoanService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class LoanServiceImpl implements LoanService {

    private final LoanRepository loanRepository;
    private final MemberRepository memberRepository;

    public LoanServiceImpl(LoanRepository loanRepository, MemberRepository memberRepository) {
        this.loanRepository = loanRepository;
        this.memberRepository = memberRepository;
    }

    @Override
    @Transactional
    public LoanResponse createLoan(LoanRequest request) {
        Member member = memberRepository.findById(request.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + request.getMemberId()));

        if (loanRepository.existsByLoanNumber(request.getLoanNumber())) {
            throw new IllegalArgumentException("Loan number already exists: " + request.getLoanNumber());
        }

        Loan loan = LoanMapper.toEntity(request);
        loan.setMember(member);

        Loan savedLoan = loanRepository.save(loan);
        return LoanMapper.toResponse(savedLoan);
    }

    @Override
    public List<LoanResponse> getAllLoans() {
        return loanRepository.findAll()
                .stream()
                .map(LoanMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public LoanResponse getLoanById(Long id) {
        Loan loan = loanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Loan not found with id: " + id));
        return LoanMapper.toResponse(loan);
    }

    @Override
    @Transactional
    public LoanResponse updateLoan(Long id, LoanRequest request) {
        Loan existingLoan = loanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Loan not found with id: " + id));

        Member member = memberRepository.findById(request.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + request.getMemberId()));

        if (!existingLoan.getLoanNumber().equals(request.getLoanNumber())
                && loanRepository.existsByLoanNumber(request.getLoanNumber())) {
            throw new IllegalArgumentException("Loan number already exists: " + request.getLoanNumber());
        }

        existingLoan.setLoanNumber(request.getLoanNumber());
        existingLoan.setMember(member);
        existingLoan.setLoanType(request.getLoanType());
        existingLoan.setPrincipalAmount(request.getPrincipalAmount() != null ? BigDecimal.valueOf(request.getPrincipalAmount()) : null);
        existingLoan.setInterestRate(request.getInterestRate() != null ? BigDecimal.valueOf(request.getInterestRate()) : null);
        existingLoan.setTenureMonths(request.getTenureMonths());
        existingLoan.setDisbursedAmount(request.getDisbursedAmount() != null ? BigDecimal.valueOf(request.getDisbursedAmount()) : null);
        existingLoan.setOutstandingAmount(request.getOutstandingAmount() != null ? BigDecimal.valueOf(request.getOutstandingAmount()) : null);
        if (request.getStatus() != null) {
            existingLoan.setStatus(request.getStatus());
        }
        existingLoan.setApplicationDate(request.getApplicationDate());
        existingLoan.setDisbursementDate(request.getDisbursementDate());
        existingLoan.setRemarks(request.getRemarks());

        Loan updatedLoan = loanRepository.save(existingLoan);
        return LoanMapper.toResponse(updatedLoan);
    }

    @Override
    @Transactional
    public void deleteLoan(Long id) {
        if (!loanRepository.existsById(id)) {
            throw new ResourceNotFoundException("Loan not found with id: " + id);
        }
        loanRepository.deleteById(id);
    }
}
