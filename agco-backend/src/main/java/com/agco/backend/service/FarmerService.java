package com.agco.backend.service;

import com.agco.backend.dto.request.FarmerRequest;
import com.agco.backend.dto.response.FarmerResponse;

import java.util.List;

public interface FarmerService {

    FarmerResponse createFarmer(FarmerRequest request);

    List<FarmerResponse> getAllFarmers();

    FarmerResponse getFarmerById(Long id);

    FarmerResponse getFarmerByMemberId(Long memberId);

    FarmerResponse updateFarmer(Long id, FarmerRequest request);

    void deleteFarmer(Long id);
}
