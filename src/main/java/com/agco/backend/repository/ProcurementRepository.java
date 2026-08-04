package com.agco.backend.repository;

import com.agco.backend.entity.Member;
import com.agco.backend.entity.Procurement;
import com.agco.backend.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProcurementRepository extends JpaRepository<Procurement, Long> {

    List<Procurement> findByMember(Member member);

    List<Procurement> findByMemberId(Long memberId);

    Optional<Procurement> findByProcurementNumber(String procurementNumber);

    boolean existsByProcurementNumber(String procurementNumber);

    List<Procurement> findByPaymentStatus(PaymentStatus paymentStatus);
}
