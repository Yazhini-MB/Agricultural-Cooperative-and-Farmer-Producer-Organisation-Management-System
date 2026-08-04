package com.agco.backend.service.impl;

import com.agco.backend.dto.request.ProcurementRequest;
import com.agco.backend.dto.response.ProcurementResponse;
import com.agco.backend.entity.Member;
import com.agco.backend.entity.Procurement;
import com.agco.backend.exception.ResourceNotFoundException;
import com.agco.backend.mapper.ProcurementMapper;
import com.agco.backend.repository.MemberRepository;
import com.agco.backend.repository.ProcurementRepository;
import com.agco.backend.service.ProcurementService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class ProcurementServiceImpl implements ProcurementService {

    private final ProcurementRepository procurementRepository;
    private final MemberRepository memberRepository;

    public ProcurementServiceImpl(ProcurementRepository procurementRepository, MemberRepository memberRepository) {
        this.procurementRepository = procurementRepository;
        this.memberRepository = memberRepository;
    }

    @Override
    @Transactional
    public ProcurementResponse createProcurement(ProcurementRequest request) {
        Member member = memberRepository.findById(request.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + request.getMemberId()));

        if (procurementRepository.existsByProcurementNumber(request.getProcurementNumber())) {
            throw new IllegalArgumentException("Procurement number already exists: " + request.getProcurementNumber());
        }

        Procurement procurement = ProcurementMapper.toEntity(request);
        procurement.setMember(member);

        Procurement savedProcurement = procurementRepository.save(procurement);
        return ProcurementMapper.toResponse(savedProcurement);
    }

    @Override
    public List<ProcurementResponse> getAllProcurements() {
        return procurementRepository.findAll()
                .stream()
                .map(ProcurementMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public ProcurementResponse getProcurementById(Long id) {
        Procurement procurement = procurementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Procurement not found with id: " + id));
        return ProcurementMapper.toResponse(procurement);
    }

    @Override
    @Transactional
    public ProcurementResponse updateProcurement(Long id, ProcurementRequest request) {
        Procurement existingProcurement = procurementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Procurement not found with id: " + id));

        Member member = memberRepository.findById(request.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + request.getMemberId()));

        if (!existingProcurement.getProcurementNumber().equals(request.getProcurementNumber())
                && procurementRepository.existsByProcurementNumber(request.getProcurementNumber())) {
            throw new IllegalArgumentException("Procurement number already exists: " + request.getProcurementNumber());
        }

        existingProcurement.setProcurementNumber(request.getProcurementNumber());
        existingProcurement.setMember(member);
        existingProcurement.setCropName(request.getCropName());
        existingProcurement.setQuantity(request.getQuantity() != null ? BigDecimal.valueOf(request.getQuantity()) : null);
        existingProcurement.setUnitPrice(request.getUnitPrice() != null ? BigDecimal.valueOf(request.getUnitPrice()) : null);
        existingProcurement.setTotalAmount(request.getTotalAmount() != null ? BigDecimal.valueOf(request.getTotalAmount()) : null);
        existingProcurement.setGrade(request.getGrade());
        existingProcurement.setPaymentStatus(request.getPaymentStatus());
        existingProcurement.setProcurementDate(request.getProcurementDate());
        existingProcurement.setRemarks(request.getRemarks());

        Procurement updatedProcurement = procurementRepository.save(existingProcurement);
        return ProcurementMapper.toResponse(updatedProcurement);
    }

    @Override
    @Transactional
    public void deleteProcurement(Long id) {
        if (!procurementRepository.existsById(id)) {
            throw new ResourceNotFoundException("Procurement not found with id: " + id);
        }
        procurementRepository.deleteById(id);
    }
}
