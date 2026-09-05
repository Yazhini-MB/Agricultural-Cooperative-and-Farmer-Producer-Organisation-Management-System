package com.agco.backend.controller;

import com.agco.backend.dto.request.ProcurementRequest;
import com.agco.backend.dto.response.ProcurementResponse;
import com.agco.backend.service.ProcurementService;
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
@RequestMapping("/api/procurements")
public class ProcurementController {

    private final ProcurementService procurementService;

    public ProcurementController(ProcurementService procurementService) {
        this.procurementService = procurementService;
    }

    @PostMapping
    public ResponseEntity<ProcurementResponse> createProcurement(@Valid @RequestBody ProcurementRequest request) {
        return new ResponseEntity<>(
                procurementService.createProcurement(request),
                HttpStatus.CREATED
        );
    }

    @GetMapping
    public ResponseEntity<List<ProcurementResponse>> getAllProcurements() {
        return ResponseEntity.ok(procurementService.getAllProcurements());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProcurementResponse> getProcurementById(@PathVariable Long id) {
        return ResponseEntity.ok(procurementService.getProcurementById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProcurementResponse> updateProcurement(
            @PathVariable Long id,
            @Valid @RequestBody ProcurementRequest request) {

        return ResponseEntity.ok(procurementService.updateProcurement(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteProcurement(@PathVariable Long id) {
        procurementService.deleteProcurement(id);
        return ResponseEntity.ok("Procurement deleted successfully");
    }
}
