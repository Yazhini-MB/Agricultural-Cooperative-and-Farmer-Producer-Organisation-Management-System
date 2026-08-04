package com.agco.backend.controller;

import com.agco.backend.dto.request.LandHoldingRequest;
import com.agco.backend.dto.response.LandHoldingResponse;
import com.agco.backend.service.LandHoldingService;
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
@RequestMapping("/api/land-holdings")
public class LandHoldingController {

    private final LandHoldingService landHoldingService;

    public LandHoldingController(LandHoldingService landHoldingService) {
        this.landHoldingService = landHoldingService;
    }

    @PostMapping
    public ResponseEntity<LandHoldingResponse> createLandHolding(@Valid @RequestBody LandHoldingRequest request) {
        return new ResponseEntity<>(
                landHoldingService.createLandHolding(request),
                HttpStatus.CREATED
        );
    }

    @GetMapping
    public ResponseEntity<List<LandHoldingResponse>> getAllLandHoldings() {
        return ResponseEntity.ok(landHoldingService.getAllLandHoldings());
    }

    @GetMapping("/{id}")
    public ResponseEntity<LandHoldingResponse> getLandHoldingById(@PathVariable Long id) {
        return ResponseEntity.ok(landHoldingService.getLandHoldingById(id));
    }

    @GetMapping("/member/{memberId}")
    public ResponseEntity<List<LandHoldingResponse>> getLandHoldingsByMember(@PathVariable Long memberId) {
        return ResponseEntity.ok(landHoldingService.getLandHoldingsByMember(memberId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<LandHoldingResponse> updateLandHolding(
            @PathVariable Long id,
            @Valid @RequestBody LandHoldingRequest request) {

        return ResponseEntity.ok(landHoldingService.updateLandHolding(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteLandHolding(@PathVariable Long id) {
        landHoldingService.deleteLandHolding(id);
        return ResponseEntity.ok("Land holding deleted successfully");
    }
}
