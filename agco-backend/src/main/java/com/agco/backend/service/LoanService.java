package com.agco.backend.service;

import com.agco.backend.dto.request.LoanRequest;
import com.agco.backend.dto.response.LoanResponse;

import java.util.List;

public interface LoanService {

    LoanResponse createLoan(LoanRequest request);

    List<LoanResponse> getAllLoans();

    LoanResponse getLoanById(Long id);

    LoanResponse updateLoan(Long id, LoanRequest request);

    void deleteLoan(Long id);
}
