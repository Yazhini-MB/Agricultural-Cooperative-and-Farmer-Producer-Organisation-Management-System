package com.agco.backend.service.impl;

import com.agco.backend.dto.request.CommodityRequest;
import com.agco.backend.dto.response.CommodityResponse;
import com.agco.backend.entity.Commodity;
import com.agco.backend.exception.ResourceNotFoundException;
import com.agco.backend.mapper.CommodityMapper;
import com.agco.backend.repository.CommodityRepository;
import com.agco.backend.service.CommodityService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class CommodityServiceImpl implements CommodityService {

    private final CommodityRepository commodityRepository;

    public CommodityServiceImpl(CommodityRepository commodityRepository) {
        this.commodityRepository = commodityRepository;
    }

    @Override
    @Transactional
    public CommodityResponse createCommodity(CommodityRequest request) {
        if (commodityRepository.existsByCommodityCode(request.getCommodityCode())) {
            throw new IllegalArgumentException("Commodity code already exists: " + request.getCommodityCode());
        }

        Commodity commodity = CommodityMapper.toEntity(request);
        Commodity savedCommodity = commodityRepository.save(commodity);
        return CommodityMapper.toResponse(savedCommodity);
    }

    @Override
    public List<CommodityResponse> getAllCommodities() {
        return commodityRepository.findAll()
                .stream()
                .map(CommodityMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public CommodityResponse getCommodityById(Long id) {
        Commodity commodity = commodityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Commodity not found with id: " + id));
        return CommodityMapper.toResponse(commodity);
    }

    @Override
    @Transactional
    public CommodityResponse updateCommodity(Long id, CommodityRequest request) {
        Commodity existingCommodity = commodityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Commodity not found with id: " + id));

        if (!existingCommodity.getCommodityCode().equals(request.getCommodityCode())
                && commodityRepository.existsByCommodityCode(request.getCommodityCode())) {
            throw new IllegalArgumentException("Commodity code already exists: " + request.getCommodityCode());
        }

        existingCommodity.setCommodityCode(request.getCommodityCode());
        existingCommodity.setName(request.getName());
        existingCommodity.setCategory(request.getCategory());
        existingCommodity.setUnitOfMeasure(request.getUnitOfMeasure());
        existingCommodity.setMinimumSupportPrice(request.getMinimumSupportPrice() != null ? BigDecimal.valueOf(request.getMinimumSupportPrice()) : null);
        existingCommodity.setMarketPrice(request.getMarketPrice() != null ? BigDecimal.valueOf(request.getMarketPrice()) : null);
        existingCommodity.setDescription(request.getDescription());
        existingCommodity.setStatus(request.getStatus());

        Commodity updatedCommodity = commodityRepository.save(existingCommodity);
        return CommodityMapper.toResponse(updatedCommodity);
    }

    @Override
    @Transactional
    public void deleteCommodity(Long id) {
        if (!commodityRepository.existsById(id)) {
            throw new ResourceNotFoundException("Commodity not found with id: " + id);
        }
        commodityRepository.deleteById(id);
    }
}
