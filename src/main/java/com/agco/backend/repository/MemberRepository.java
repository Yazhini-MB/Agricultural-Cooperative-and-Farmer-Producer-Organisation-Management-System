package com.agco.backend.repository;

import com.agco.backend.entity.Member;
import com.agco.backend.enums.MemberStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MemberRepository extends JpaRepository<Member, Long> {

    boolean existsByMemberId(String memberId);

    boolean existsByPhone(String phone);

    Optional<Member> findByMemberId(String memberId);

    List<Member> findByStatus(MemberStatus status);
}
