package com.agco.backend.service.impl;

import com.agco.backend.dto.request.InventoryRequest;
import com.agco.backend.dto.response.InventoryResponse;
import com.agco.backend.entity.Inventory;
import com.agco.backend.entity.Warehouse;
import com.agco.backend.exception.ResourceNotFoundException;
import com.agco.backend.mapper.InventoryMapper;
import com.agco.backend.repository.InventoryRepository;
import com.agco.backend.repository.WarehouseRepository;
import com.agco.backend.service.InventoryService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class InventoryServiceImpl implements InventoryService {

    private final InventoryRepository inventoryRepository;
    private final WarehouseRepository warehouseRepository;

    public InventoryServiceImpl(InventoryRepository inventoryRepository, WarehouseRepository warehouseRepository) {
        this.inventoryRepository = inventoryRepository;
        this.warehouseRepository = warehouseRepository;
    }

    @Override
    @Transactional
    public InventoryResponse createInventory(InventoryRequest request) {
        Warehouse warehouse = warehouseRepository.findById(request.getWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse not found with id: " + request.getWarehouseId()));

        if (inventoryRepository.existsByItemCode(request.getItemCode())) {
            throw new IllegalArgumentException("Item code already exists: " + request.getItemCode());
        }

        Inventory inventory = InventoryMapper.toEntity(request);
        inventory.setWarehouse(warehouse);

        Inventory savedInventory = inventoryRepository.save(inventory);
        return InventoryMapper.toResponse(savedInventory);
    }

    @Override
    public List<InventoryResponse> getAllInventories() {
        return inventoryRepository.findAll()
                .stream()
                .map(InventoryMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public InventoryResponse getInventoryById(Long id) {
        Inventory inventory = inventoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory item not found with id: " + id));
        return InventoryMapper.toResponse(inventory);
    }

    @Override
    @Transactional
    public InventoryResponse updateInventory(Long id, InventoryRequest request) {
        Inventory existingInventory = inventoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory item not found with id: " + id));

        Warehouse warehouse = warehouseRepository.findById(request.getWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse not found with id: " + request.getWarehouseId()));

        if (!existingInventory.getItemCode().equals(request.getItemCode())
                && inventoryRepository.existsByItemCode(request.getItemCode())) {
            throw new IllegalArgumentException("Item code already exists: " + request.getItemCode());
        }

        existingInventory.setItemCode(request.getItemCode());
        existingInventory.setCropName(request.getCropName());
        existingInventory.setWarehouse(warehouse);
        existingInventory.setQuantity(request.getQuantity() != null ? BigDecimal.valueOf(request.getQuantity()) : null);
        existingInventory.setUnitOfMeasure(request.getUnitOfMeasure());
        existingInventory.setReorderLevel(request.getReorderLevel() != null ? BigDecimal.valueOf(request.getReorderLevel()) : null);
        existingInventory.setRemarks(request.getRemarks());

        Inventory updatedInventory = inventoryRepository.save(existingInventory);
        return InventoryMapper.toResponse(updatedInventory);
    }

    @Override
    @Transactional
    public void deleteInventory(Long id) {
        if (!inventoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Inventory item not found with id: " + id);
        }
        inventoryRepository.deleteById(id);
    }
}
