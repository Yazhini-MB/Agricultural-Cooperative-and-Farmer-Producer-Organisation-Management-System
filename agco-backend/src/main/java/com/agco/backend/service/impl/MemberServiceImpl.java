package com.agco.backend.service.impl;

import com.agco.backend.dto.request.MemberRequest;
import com.agco.backend.dto.response.MemberResponse;
import com.agco.backend.entity.Member;
import com.agco.backend.exception.ResourceNotFoundException;
import com.agco.backend.mapper.MemberMapper;
import com.agco.backend.repository.MemberRepository;
import com.agco.backend.service.MemberService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MemberServiceImpl implements MemberService {

    private final MemberRepository memberRepository;

    public MemberServiceImpl(MemberRepository memberRepository) {
        this.memberRepository = memberRepository;
    }

    @Override
    public MemberResponse createMember(MemberRequest request) {
        if (memberRepository.existsByMemberId(request.getMemberId())) {
            throw new IllegalArgumentException("Member ID already exists");
        }
        if (memberRepository.existsByPhone(request.getPhone())) {
            throw new IllegalArgumentException("Phone number already exists");
        }
        Member member = MemberMapper.toEntity(request);
        Member savedMember = memberRepository.save(member);
        return MemberMapper.toResponse(savedMember);
    }

    @Override
    public List<MemberResponse> getAllMembers() {
        return memberRepository.findAll()
                .stream()
                .map(MemberMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public MemberResponse getMemberById(Long id) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + id));
        return MemberMapper.toResponse(member);
    }

    @Override
    public MemberResponse getMemberByMemberId(String memberId) {
        Member member = memberRepository.findByMemberId(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with memberId: " + memberId));
        return MemberMapper.toResponse(member);
    }

    @Override
    public MemberResponse updateMember(Long id, MemberRequest request) {
        Member existingMember = memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + id));

        existingMember.setMemberId(request.getMemberId());
        existingMember.setName(request.getName());
        existingMember.setPhone(request.getPhone());
        existingMember.setVillage(request.getVillage());
        existingMember.setLandHoldingAcres(request.getLandHoldingAcres() != null ? BigDecimal.valueOf(request.getLandHoldingAcres()) : null);
        existingMember.setShareCapital(request.getShareCapital() != null ? BigDecimal.valueOf(request.getShareCapital()) : null);
        existingMember.setJoiningDate(request.getJoiningDate());
        existingMember.setStatus(request.getStatus());

        Member updatedMember = memberRepository.save(existingMember);
        return MemberMapper.toResponse(updatedMember);
    }

    @Override
    public void deleteMember(Long id) {
        if (!memberRepository.existsById(id)) {
            throw new ResourceNotFoundException("Member not found with id: " + id);
        }
        memberRepository.deleteById(id);
    }
}
