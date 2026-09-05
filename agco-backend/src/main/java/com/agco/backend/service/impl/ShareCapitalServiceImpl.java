package com.agco.backend.service.impl;

import com.agco.backend.dto.request.ShareCapitalRequest;
import com.agco.backend.dto.response.ShareCapitalResponse;
import com.agco.backend.entity.Member;
import com.agco.backend.entity.ShareCapital;
import com.agco.backend.exception.ResourceNotFoundException;
import com.agco.backend.mapper.ShareCapitalMapper;
import com.agco.backend.repository.MemberRepository;
import com.agco.backend.repository.ShareCapitalRepository;
import com.agco.backend.service.ShareCapitalService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class ShareCapitalServiceImpl implements ShareCapitalService {

    private final ShareCapitalRepository shareCapitalRepository;
    private final MemberRepository memberRepository;

    public ShareCapitalServiceImpl(ShareCapitalRepository shareCapitalRepository, MemberRepository memberRepository) {
        this.shareCapitalRepository = shareCapitalRepository;
        this.memberRepository = memberRepository;
    }

    @Override
    @Transactional
    public ShareCapitalResponse createShareCapital(ShareCapitalRequest request) {
        Member member = memberRepository.findById(request.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + request.getMemberId()));

        if (shareCapitalRepository.existsByTransactionNumber(request.getTransactionNumber())) {
            throw new IllegalArgumentException("Transaction number already exists: " + request.getTransactionNumber());
        }

        ShareCapital shareCapital = ShareCapitalMapper.toEntity(request);
        shareCapital.setMember(member);

        ShareCapital savedShareCapital = shareCapitalRepository.save(shareCapital);
        return ShareCapitalMapper.toResponse(savedShareCapital);
    }

    @Override
    public List<ShareCapitalResponse> getAllShareCapital() {
        return shareCapitalRepository.findAll()
                .stream()
                .map(ShareCapitalMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public ShareCapitalResponse getShareCapitalById(Long id) {
        ShareCapital shareCapital = shareCapitalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Share capital record not found with id: " + id));
        return ShareCapitalMapper.toResponse(shareCapital);
    }

    @Override
    public List<ShareCapitalResponse> getShareCapitalByMember(Long memberId) {
        if (!memberRepository.existsById(memberId)) {
            throw new ResourceNotFoundException("Member not found with id: " + memberId);
        }

        return shareCapitalRepository.findByMemberId(memberId)
                .stream()
                .map(ShareCapitalMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ShareCapitalResponse updateShareCapital(Long id, ShareCapitalRequest request) {
        ShareCapital existingShareCapital = shareCapitalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Share capital record not found with id: " + id));

        Member member = memberRepository.findById(request.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + request.getMemberId()));

        if (!existingShareCapital.getTransactionNumber().equals(request.getTransactionNumber())
                && shareCapitalRepository.existsByTransactionNumber(request.getTransactionNumber())) {
            throw new IllegalArgumentException("Transaction number already exists: " + request.getTransactionNumber());
        }

        existingShareCapital.setTransactionNumber(request.getTransactionNumber());
        existingShareCapital.setMember(member);
        existingShareCapital.setNumberOfShares(request.getNumberOfShares());
        existingShareCapital.setSharePrice(request.getSharePrice() != null ? BigDecimal.valueOf(request.getSharePrice()) : null);
        existingShareCapital.setTotalAmount(request.getTotalAmount() != null ? BigDecimal.valueOf(request.getTotalAmount()) : null);
        existingShareCapital.setTransactionDate(request.getTransactionDate());
        existingShareCapital.setPaymentMode(request.getPaymentMode());
        existingShareCapital.setRemarks(request.getRemarks());

        ShareCapital updatedShareCapital = shareCapitalRepository.save(existingShareCapital);
        return ShareCapitalMapper.toResponse(updatedShareCapital);
    }

    @Override
    @Transactional
    public void deleteShareCapital(Long id) {
        if (!shareCapitalRepository.existsById(id)) {
            throw new ResourceNotFoundException("Share capital record not found with id: " + id);
        }
        shareCapitalRepository.deleteById(id);
    }
}
