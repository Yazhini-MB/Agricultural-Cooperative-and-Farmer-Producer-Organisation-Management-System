package com.agco.backend.repository;

import com.agco.backend.entity.Payment;
import com.agco.backend.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByPaymentReference(String paymentReference);

    boolean existsByPaymentReference(String paymentReference);

    List<Payment> findByMemberId(Long memberId);

    List<Payment> findByPaymentStatus(PaymentStatus paymentStatus);
}
