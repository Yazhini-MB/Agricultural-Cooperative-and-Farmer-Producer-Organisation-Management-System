package com.agco.backend.service.impl;

import com.agco.backend.dto.request.LandHoldingRequest;
import com.agco.backend.dto.response.LandHoldingResponse;
import com.agco.backend.entity.LandHolding;
import com.agco.backend.entity.Member;
import com.agco.backend.exception.ResourceNotFoundException;
import com.agco.backend.mapper.LandHoldingMapper;
import com.agco.backend.repository.LandHoldingRepository;
import com.agco.backend.repository.MemberRepository;
import com.agco.backend.service.LandHoldingService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class LandHoldingServiceImpl implements LandHoldingService {

    private final LandHoldingRepository landHoldingRepository;
    private final MemberRepository memberRepository;

    public LandHoldingServiceImpl(LandHoldingRepository landHoldingRepository, MemberRepository memberRepository) {
        this.landHoldingRepository = landHoldingRepository;
        this.memberRepository = memberRepository;
    }

    @Override
    @Transactional
    public LandHoldingResponse createLandHolding(LandHoldingRequest request) {
        Member member = memberRepository.findById(request.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + request.getMemberId()));

        LandHolding landHolding = LandHoldingMapper.toEntity(request);
        landHolding.setMember(member);

        LandHolding savedLandHolding = landHoldingRepository.save(landHolding);
        return LandHoldingMapper.toResponse(savedLandHolding);
    }

    @Override
    public List<LandHoldingResponse> getAllLandHoldings() {
        return landHoldingRepository.findAll()
                .stream()
                .map(LandHoldingMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public LandHoldingResponse getLandHoldingById(Long id) {
        LandHolding landHolding = landHoldingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Land holding not found with id: " + id));
        return LandHoldingMapper.toResponse(landHolding);
    }

    @Override
    public List<LandHoldingResponse> getLandHoldingsByMember(Long memberId) {
        if (!memberRepository.existsById(memberId)) {
            throw new ResourceNotFoundException("Member not found with id: " + memberId);
        }

        return landHoldingRepository.findByMemberId(memberId)
                .stream()
                .map(LandHoldingMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public LandHoldingResponse updateLandHolding(Long id, LandHoldingRequest request) {
        LandHolding existingLandHolding = landHoldingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Land holding not found with id: " + id));

        Member member = memberRepository.findById(request.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + request.getMemberId()));

        existingLandHolding.setMember(member);
        existingLandHolding.setSurveyNumber(request.getSurveyNumber());
        existingLandHolding.setPassbookNumber(request.getPassbookNumber());
        existingLandHolding.setAreaInAcres(request.getAreaInAcres() != null ? BigDecimal.valueOf(request.getAreaInAcres()) : null);
        existingLandHolding.setCultivableArea(request.getCultivableArea() != null ? BigDecimal.valueOf(request.getCultivableArea()) : null);
        existingLandHolding.setIrrigationType(request.getIrrigationType());
        existingLandHolding.setSoilType(request.getSoilType());
        existingLandHolding.setOwnershipType(request.getOwnershipType());
        existingLandHolding.setLocation(request.getLocation());
        existingLandHolding.setDistrict(request.getDistrict());
        existingLandHolding.setState(request.getState());
        existingLandHolding.setPincode(request.getPincode());
        existingLandHolding.setRemarks(request.getRemarks());

        LandHolding updatedLandHolding = landHoldingRepository.save(existingLandHolding);
        return LandHoldingMapper.toResponse(updatedLandHolding);
    }

    @Override
    @Transactional
    public void deleteLandHolding(Long id) {
        if (!landHoldingRepository.existsById(id)) {
            throw new ResourceNotFoundException("Land holding not found with id: " + id);
        }
        landHoldingRepository.deleteById(id);
    }
}
