package com.agco.backend.service;

import com.agco.backend.dto.request.LandHoldingRequest;
import com.agco.backend.dto.response.LandHoldingResponse;

import java.util.List;

public interface LandHoldingService {

    LandHoldingResponse createLandHolding(LandHoldingRequest request);

    List<LandHoldingResponse> getAllLandHoldings();

    LandHoldingResponse getLandHoldingById(Long id);

    List<LandHoldingResponse> getLandHoldingsByMember(Long memberId);

    LandHoldingResponse updateLandHolding(Long id, LandHoldingRequest request);

    void deleteLandHolding(Long id);
}
