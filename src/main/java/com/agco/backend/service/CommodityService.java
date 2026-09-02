package com.agco.backend.service;

import com.agco.backend.dto.request.CommodityRequest;
import com.agco.backend.dto.response.CommodityResponse;

import java.util.List;

public interface CommodityService {

    CommodityResponse createCommodity(CommodityRequest request);

    List<CommodityResponse> getAllCommodities();

    CommodityResponse getCommodityById(Long id);

    CommodityResponse updateCommodity(Long id, CommodityRequest request);

    void deleteCommodity(Long id);
}
