package com.agco.backend.service.impl;

import com.agco.backend.dto.request.FarmerRequest;
import com.agco.backend.dto.response.FarmerResponse;
import com.agco.backend.entity.Farmer;
import com.agco.backend.entity.Member;
import com.agco.backend.exception.ResourceNotFoundException;
import com.agco.backend.mapper.FarmerMapper;
import com.agco.backend.repository.FarmerRepository;
import com.agco.backend.repository.MemberRepository;
import com.agco.backend.service.FarmerService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class FarmerServiceImpl implements FarmerService {

    private final FarmerRepository farmerRepository;
    private final MemberRepository memberRepository;

    public FarmerServiceImpl(FarmerRepository farmerRepository,
                             MemberRepository memberRepository) {
        this.farmerRepository = farmerRepository;
        this.memberRepository = memberRepository;
    }

    @Override
    public FarmerResponse createFarmer(FarmerRequest request) {

        if (farmerRepository.existsByMemberId(request.getMemberId())) {
            throw new IllegalArgumentException("Farmer already exists for this member.");
        }

        if (farmerRepository.existsByAadhaarNumber(request.getAadhaarNumber())) {
            throw new IllegalArgumentException("Aadhaar number already exists.");
        }

        Member member = memberRepository.findById(request.getMemberId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Member not found with id : " + request.getMemberId()));

        Farmer farmer = FarmerMapper.toEntity(request, member);

        Farmer saved = farmerRepository.save(farmer);

        return FarmerMapper.toResponse(saved);
    }

    @Override
    public List<FarmerResponse> getAllFarmers() {
        return farmerRepository.findAll()
                .stream()
                .map(FarmerMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public FarmerResponse getFarmerById(Long id) {

        Farmer farmer = farmerRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Farmer not found with id : " + id));

        return FarmerMapper.toResponse(farmer);
    }

    @Override
    public FarmerResponse getFarmerByMemberId(Long memberId) {

        Farmer farmer = farmerRepository.findByMemberId(memberId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Farmer not found for member id : " + memberId));

        return FarmerMapper.toResponse(farmer);
    }

    @Override
    public FarmerResponse updateFarmer(Long id, FarmerRequest request) {

        Farmer farmer = farmerRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Farmer not found with id : " + id));

        farmer.setAadhaarNumber(request.getAadhaarNumber());
        farmer.setBankAccountNumber(request.getBankAccountNumber());
        farmer.setIfscCode(request.getIfscCode());
        farmer.setSoilType(request.getSoilType());
        farmer.setIrrigationType(request.getIrrigationType());
        farmer.setPrimaryCrop(request.getPrimaryCrop());

        if (request.getAnnualIncome() != null) {
            farmer.setAnnualIncome(java.math.BigDecimal.valueOf(request.getAnnualIncome()));
        }

        Farmer updated = farmerRepository.save(farmer);

        return FarmerMapper.toResponse(updated);
    }

    @Override
    public void deleteFarmer(Long id) {

        Farmer farmer = farmerRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Farmer not found with id : " + id));

        farmerRepository.delete(farmer);
    }
}
