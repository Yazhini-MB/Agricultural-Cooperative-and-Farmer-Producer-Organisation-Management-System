package com.agco.backend.service;

import com.agco.backend.dto.request.SalesRequest;
import com.agco.backend.dto.response.SalesResponse;

import java.util.List;

public interface SalesService {

    SalesResponse createSales(SalesRequest request);

    List<SalesResponse> getAllSales();

    SalesResponse getSalesById(Long id);

    SalesResponse updateSales(Long id, SalesRequest request);

    void deleteSales(Long id);
}
