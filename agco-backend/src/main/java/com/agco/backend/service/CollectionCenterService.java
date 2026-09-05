package com.agco.backend.service;

import com.agco.backend.dto.request.CollectionCenterRequest;
import com.agco.backend.dto.response.CollectionCenterResponse;

import java.util.List;

public interface CollectionCenterService {

    CollectionCenterResponse createCollectionCenter(CollectionCenterRequest request);

    List<CollectionCenterResponse> getAllCollectionCenters();

    CollectionCenterResponse getCollectionCenterById(Long id);

    CollectionCenterResponse updateCollectionCenter(Long id, CollectionCenterRequest request);

    void deleteCollectionCenter(Long id);
}
