package com.agco.backend.service.impl;

import com.agco.backend.dto.request.WarehouseRequest;
import com.agco.backend.dto.response.WarehouseResponse;
import com.agco.backend.entity.Warehouse;
import com.agco.backend.exception.ResourceNotFoundException;
import com.agco.backend.mapper.WarehouseMapper;
import com.agco.backend.repository.WarehouseRepository;
import com.agco.backend.service.WarehouseService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class WarehouseServiceImpl implements WarehouseService {

    private final WarehouseRepository warehouseRepository;

    public WarehouseServiceImpl(WarehouseRepository warehouseRepository) {
        this.warehouseRepository = warehouseRepository;
    }

    @Override
    @Transactional
    public WarehouseResponse createWarehouse(WarehouseRequest request) {
        if (warehouseRepository.existsByWarehouseCode(request.getWarehouseCode())) {
            throw new IllegalArgumentException("Warehouse code already exists: " + request.getWarehouseCode());
        }

        Warehouse warehouse = WarehouseMapper.toEntity(request);

        Warehouse savedWarehouse = warehouseRepository.save(warehouse);
        return WarehouseMapper.toResponse(savedWarehouse);
    }

    @Override
    public List<WarehouseResponse> getAllWarehouses() {
        return warehouseRepository.findAll()
                .stream()
                .map(WarehouseMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public WarehouseResponse getWarehouseById(Long id) {
        Warehouse warehouse = warehouseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse not found with id: " + id));
        return WarehouseMapper.toResponse(warehouse);
    }

    @Override
    @Transactional
    public WarehouseResponse updateWarehouse(Long id, WarehouseRequest request) {
        Warehouse existingWarehouse = warehouseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse not found with id: " + id));

        if (!existingWarehouse.getWarehouseCode().equals(request.getWarehouseCode())
                && warehouseRepository.existsByWarehouseCode(request.getWarehouseCode())) {
            throw new IllegalArgumentException("Warehouse code already exists: " + request.getWarehouseCode());
        }

        existingWarehouse.setWarehouseCode(request.getWarehouseCode());
        existingWarehouse.setName(request.getName());
        existingWarehouse.setLocation(request.getLocation());
        existingWarehouse.setCapacity(request.getCapacity() != null ? BigDecimal.valueOf(request.getCapacity()) : null);
        existingWarehouse.setCurrentStock(request.getCurrentStock() != null ? BigDecimal.valueOf(request.getCurrentStock()) : BigDecimal.ZERO);
        existingWarehouse.setManagerName(request.getManagerName());
        existingWarehouse.setContactNumber(request.getContactNumber());
        if (request.getStatus() != null) {
            existingWarehouse.setStatus(request.getStatus());
        }

        Warehouse updatedWarehouse = warehouseRepository.save(existingWarehouse);
        return WarehouseMapper.toResponse(updatedWarehouse);
    }

    @Override
    @Transactional
    public void deleteWarehouse(Long id) {
        if (!warehouseRepository.existsById(id)) {
            throw new ResourceNotFoundException("Warehouse not found with id: " + id);
        }
        warehouseRepository.deleteById(id);
    }
}
