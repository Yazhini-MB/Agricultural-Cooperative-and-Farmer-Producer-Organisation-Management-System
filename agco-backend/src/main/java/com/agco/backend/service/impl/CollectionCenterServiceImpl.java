package com.agco.backend.service.impl;

import com.agco.backend.dto.request.CollectionCenterRequest;
import com.agco.backend.dto.response.CollectionCenterResponse;
import com.agco.backend.entity.CollectionCenter;
import com.agco.backend.exception.ResourceNotFoundException;
import com.agco.backend.mapper.CollectionCenterMapper;
import com.agco.backend.repository.CollectionCenterRepository;
import com.agco.backend.service.CollectionCenterService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class CollectionCenterServiceImpl implements CollectionCenterService {

    private final CollectionCenterRepository collectionCenterRepository;

    public CollectionCenterServiceImpl(CollectionCenterRepository collectionCenterRepository) {
        this.collectionCenterRepository = collectionCenterRepository;
    }

    @Override
    @Transactional
    public CollectionCenterResponse createCollectionCenter(CollectionCenterRequest request) {
        if (collectionCenterRepository.existsByCenterCode(request.getCenterCode())) {
            throw new IllegalArgumentException("Collection center code already exists: " + request.getCenterCode());
        }

        CollectionCenter collectionCenter = CollectionCenterMapper.toEntity(request);
        CollectionCenter savedCollectionCenter = collectionCenterRepository.save(collectionCenter);
        return CollectionCenterMapper.toResponse(savedCollectionCenter);
    }

    @Override
    public List<CollectionCenterResponse> getAllCollectionCenters() {
        return collectionCenterRepository.findAll()
                .stream()
                .map(CollectionCenterMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public CollectionCenterResponse getCollectionCenterById(Long id) {
        CollectionCenter collectionCenter = collectionCenterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Collection center not found with id: " + id));
        return CollectionCenterMapper.toResponse(collectionCenter);
    }

    @Override
    @Transactional
    public CollectionCenterResponse updateCollectionCenter(Long id, CollectionCenterRequest request) {
        CollectionCenter existingCenter = collectionCenterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Collection center not found with id: " + id));

        if (!existingCenter.getCenterCode().equals(request.getCenterCode())
                && collectionCenterRepository.existsByCenterCode(request.getCenterCode())) {
            throw new IllegalArgumentException("Collection center code already exists: " + request.getCenterCode());
        }

        existingCenter.setCenterCode(request.getCenterCode());
        existingCenter.setName(request.getName());
        existingCenter.setLocation(request.getLocation());
        existingCenter.setCapacity(request.getCapacity() != null ? BigDecimal.valueOf(request.getCapacity()) : null);
        existingCenter.setContactPerson(request.getContactPerson());
        existingCenter.setContactNumber(request.getContactNumber());
        existingCenter.setStatus(request.getStatus());
        existingCenter.setRemarks(request.getRemarks());

        CollectionCenter updatedCenter = collectionCenterRepository.save(existingCenter);
        return CollectionCenterMapper.toResponse(updatedCenter);
    }

    @Override
    @Transactional
    public void deleteCollectionCenter(Long id) {
        if (!collectionCenterRepository.existsById(id)) {
            throw new ResourceNotFoundException("Collection center not found with id: " + id);
        }
        collectionCenterRepository.deleteById(id);
    }
}
