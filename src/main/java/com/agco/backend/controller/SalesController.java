package com.agco.backend.controller;

import com.agco.backend.dto.request.SalesRequest;
import com.agco.backend.dto.response.SalesResponse;
import com.agco.backend.service.SalesService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/sales")
public class SalesController {

    private final SalesService salesService;

    public SalesController(SalesService salesService) {
        this.salesService = salesService;
    }

    @PostMapping
    public ResponseEntity<SalesResponse> createSales(@Valid @RequestBody SalesRequest request) {
        return new ResponseEntity<>(
                salesService.createSales(request),
                HttpStatus.CREATED
        );
    }

    @GetMapping
    public ResponseEntity<List<SalesResponse>> getAllSales() {
        return ResponseEntity.ok(salesService.getAllSales());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SalesResponse> getSalesById(@PathVariable Long id) {
        return ResponseEntity.ok(salesService.getSalesById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SalesResponse> updateSales(
            @PathVariable Long id,
            @Valid @RequestBody SalesRequest request) {

        return ResponseEntity.ok(salesService.updateSales(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteSales(@PathVariable Long id) {
        salesService.deleteSales(id);
        return ResponseEntity.ok("Sales record deleted successfully");
    }
}
