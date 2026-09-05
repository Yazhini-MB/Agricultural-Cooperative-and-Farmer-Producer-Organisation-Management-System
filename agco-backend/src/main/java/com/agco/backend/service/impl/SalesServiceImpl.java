package com.agco.backend.service.impl;

import com.agco.backend.dto.request.SalesRequest;
import com.agco.backend.dto.response.SalesResponse;
import com.agco.backend.entity.Sales;
import com.agco.backend.entity.Warehouse;
import com.agco.backend.exception.ResourceNotFoundException;
import com.agco.backend.mapper.SalesMapper;
import com.agco.backend.repository.SalesRepository;
import com.agco.backend.repository.WarehouseRepository;
import com.agco.backend.service.SalesService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class SalesServiceImpl implements SalesService {

    private final SalesRepository salesRepository;
    private final WarehouseRepository warehouseRepository;

    public SalesServiceImpl(SalesRepository salesRepository, WarehouseRepository warehouseRepository) {
        this.salesRepository = salesRepository;
        this.warehouseRepository = warehouseRepository;
    }

    @Override
    @Transactional
    public SalesResponse createSales(SalesRequest request) {
        Warehouse warehouse = warehouseRepository.findById(request.getWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse not found with id: " + request.getWarehouseId()));

        if (salesRepository.existsByOrderNumber(request.getOrderNumber())) {
            throw new IllegalArgumentException("Order number already exists: " + request.getOrderNumber());
        }

        Sales sales = SalesMapper.toEntity(request);
        sales.setWarehouse(warehouse);

        Sales savedSales = salesRepository.save(sales);
        return SalesMapper.toResponse(savedSales);
    }

    @Override
    public List<SalesResponse> getAllSales() {
        return salesRepository.findAll()
                .stream()
                .map(SalesMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public SalesResponse getSalesById(Long id) {
        Sales sales = salesRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sales record not found with id: " + id));
        return SalesMapper.toResponse(sales);
    }

    @Override
    @Transactional
    public SalesResponse updateSales(Long id, SalesRequest request) {
        Sales existingSales = salesRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sales record not found with id: " + id));

        Warehouse warehouse = warehouseRepository.findById(request.getWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse not found with id: " + request.getWarehouseId()));

        if (!existingSales.getOrderNumber().equals(request.getOrderNumber())
                && salesRepository.existsByOrderNumber(request.getOrderNumber())) {
            throw new IllegalArgumentException("Order number already exists: " + request.getOrderNumber());
        }

        existingSales.setOrderNumber(request.getOrderNumber());
        existingSales.setBuyerName(request.getBuyerName());
        existingSales.setBuyerType(request.getBuyerType());
        existingSales.setCropName(request.getCropName());
        existingSales.setQuantity(request.getQuantity() != null ? BigDecimal.valueOf(request.getQuantity()) : null);
        existingSales.setUnitPrice(request.getUnitPrice() != null ? BigDecimal.valueOf(request.getUnitPrice()) : null);
        existingSales.setTotalAmount(request.getTotalAmount() != null ? BigDecimal.valueOf(request.getTotalAmount()) : null);
        existingSales.setWarehouse(warehouse);
        existingSales.setPaymentStatus(request.getPaymentStatus());
        existingSales.setOrderDate(request.getOrderDate());
        existingSales.setRemarks(request.getRemarks());

        Sales updatedSales = salesRepository.save(existingSales);
        return SalesMapper.toResponse(updatedSales);
    }

    @Override
    @Transactional
    public void deleteSales(Long id) {
        if (!salesRepository.existsById(id)) {
            throw new ResourceNotFoundException("Sales record not found with id: " + id);
        }
        salesRepository.deleteById(id);
    }
}
