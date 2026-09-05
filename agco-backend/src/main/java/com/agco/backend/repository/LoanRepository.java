package com.agco.backend.repository;

import com.agco.backend.entity.Loan;
import com.agco.backend.enums.LoanStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LoanRepository extends JpaRepository<Loan, Long> {

    Optional<Loan> findByLoanNumber(String loanNumber);

    boolean existsByLoanNumber(String loanNumber);

    List<Loan> findByMemberId(Long memberId);

    List<Loan> findByStatus(LoanStatus status);
}
