package com.agco.backend.repository;

import com.agco.backend.entity.LandHolding;
import com.agco.backend.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LandHoldingRepository extends JpaRepository<LandHolding, Long> {

    List<LandHolding> findByMember(Member member);

    List<LandHolding> findByMemberId(Long memberId);

    Optional<LandHolding> findBySurveyNumber(String surveyNumber);

    List<LandHolding> findBySurveyNumberContaining(String surveyNumber);

    boolean existsBySurveyNumber(String surveyNumber);

    boolean existsByMemberIdAndSurveyNumber(Long memberId, String surveyNumber);
}
