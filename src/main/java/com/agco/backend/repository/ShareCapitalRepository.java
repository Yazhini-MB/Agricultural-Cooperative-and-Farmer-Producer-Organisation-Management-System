package com.agco.backend.repository;

import com.agco.backend.entity.Member;
import com.agco.backend.entity.ShareCapital;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ShareCapitalRepository extends JpaRepository<ShareCapital, Long> {

    List<ShareCapital> findByMember(Member member);

    List<ShareCapital> findByMemberId(Long memberId);

    Optional<ShareCapital> findByTransactionNumber(String transactionNumber);

    boolean existsByTransactionNumber(String transactionNumber);

    boolean existsByMemberId(Long memberId);
}
