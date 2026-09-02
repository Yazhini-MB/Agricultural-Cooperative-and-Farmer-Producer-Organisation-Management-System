package com.agco.backend.controller;

import com.agco.backend.dto.request.CommodityRequest;
import com.agco.backend.dto.response.CommodityResponse;
import com.agco.backend.service.CommodityService;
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
@RequestMapping("/api/commodities")
public class CommodityController {

    private final CommodityService commodityService;

    public CommodityController(CommodityService commodityService) {
        this.commodityService = commodityService;
    }

    @PostMapping
    public ResponseEntity<CommodityResponse> createCommodity(@Valid @RequestBody CommodityRequest request) {
        return new ResponseEntity<>(
                commodityService.createCommodity(request),
                HttpStatus.CREATED
        );
    }

    @GetMapping
    public ResponseEntity<List<CommodityResponse>> getAllCommodities() {
        return ResponseEntity.ok(commodityService.getAllCommodities());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CommodityResponse> getCommodityById(@PathVariable Long id) {
        return ResponseEntity.ok(commodityService.getCommodityById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CommodityResponse> updateCommodity(
            @PathVariable Long id,
            @Valid @RequestBody CommodityRequest request) {

        return ResponseEntity.ok(commodityService.updateCommodity(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteCommodity(@PathVariable Long id) {
        commodityService.deleteCommodity(id);
        return ResponseEntity.ok("Commodity deleted successfully");
    }
}
