package com.agco.backend.service;

import com.agco.backend.dto.request.ProcurementRequest;
import com.agco.backend.dto.response.ProcurementResponse;

import java.util.List;

public interface ProcurementService {

    ProcurementResponse createProcurement(ProcurementRequest request);

    List<ProcurementResponse> getAllProcurements();

    ProcurementResponse getProcurementById(Long id);

    ProcurementResponse updateProcurement(Long id, ProcurementRequest request);

    void deleteProcurement(Long id);
}
