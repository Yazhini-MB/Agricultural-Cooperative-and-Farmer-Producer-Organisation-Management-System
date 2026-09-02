package com.agco.backend.mapper;

import com.agco.backend.dto.request.MemberRequest;
import com.agco.backend.dto.response.MemberResponse;
import com.agco.backend.entity.Member;

import java.math.BigDecimal;

public class MemberMapper {

    private MemberMapper() {
    }

    public static Member toEntity(MemberRequest request) {
        if (request == null) {
            return null;
        }

        Member member = new Member();
        member.setMemberId(request.getMemberId());
        member.setName(request.getName());
        member.setPhone(request.getPhone());
        member.setVillage(request.getVillage());
        member.setLandHoldingAcres(request.getLandHoldingAcres() != null ? BigDecimal.valueOf(request.getLandHoldingAcres()) : null);
        member.setShareCapital(request.getShareCapital() != null ? BigDecimal.valueOf(request.getShareCapital()) : null);
        member.setJoiningDate(request.getJoiningDate());
        member.setStatus(request.getStatus());

        return member;
    }

    public static MemberResponse toResponse(Member member) {
        if (member == null) {
            return null;
        }

        Double landHoldingAcres = member.getLandHoldingAcres() != null ? member.getLandHoldingAcres().doubleValue() : null;
        Double shareCapital = member.getShareCapital() != null ? member.getShareCapital().doubleValue() : null;

        return new MemberResponse(
                member.getId(),
                member.getMemberId(),
                member.getName(),
                member.getPhone(),
                member.getVillage(),
                landHoldingAcres,
                shareCapital,
                member.getJoiningDate(),
                member.getStatus()
        );
    }
}
