package com.agco.backend.service;

import com.agco.backend.dto.request.MemberRequest;
import com.agco.backend.dto.response.MemberResponse;

import java.util.List;

public interface MemberService {

    MemberResponse createMember(MemberRequest request);

    List<MemberResponse> getAllMembers();

    MemberResponse getMemberById(Long id);

    MemberResponse getMemberByMemberId(String memberId);

    MemberResponse updateMember(Long id, MemberRequest request);

    void deleteMember(Long id);
}
