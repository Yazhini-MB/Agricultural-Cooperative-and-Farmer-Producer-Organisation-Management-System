package com.agco.backend.controller;

import com.agco.backend.dto.request.CollectionCenterRequest;
import com.agco.backend.dto.response.CollectionCenterResponse;
import com.agco.backend.service.CollectionCenterService;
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
@RequestMapping("/api/collection-centers")
public class CollectionCenterController {

    private final CollectionCenterService collectionCenterService;

    public CollectionCenterController(CollectionCenterService collectionCenterService) {
        this.collectionCenterService = collectionCenterService;
    }

    @PostMapping
    public ResponseEntity<CollectionCenterResponse> createCollectionCenter(@Valid @RequestBody CollectionCenterRequest request) {
        return new ResponseEntity<>(
                collectionCenterService.createCollectionCenter(request),
                HttpStatus.CREATED
        );
    }

    @GetMapping
    public ResponseEntity<List<CollectionCenterResponse>> getAllCollectionCenters() {
        return ResponseEntity.ok(collectionCenterService.getAllCollectionCenters());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CollectionCenterResponse> getCollectionCenterById(@PathVariable Long id) {
        return ResponseEntity.ok(collectionCenterService.getCollectionCenterById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CollectionCenterResponse> updateCollectionCenter(
            @PathVariable Long id,
            @Valid @RequestBody CollectionCenterRequest request) {

        return ResponseEntity.ok(collectionCenterService.updateCollectionCenter(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteCollectionCenter(@PathVariable Long id) {
        collectionCenterService.deleteCollectionCenter(id);
        return ResponseEntity.ok("Collection center deleted successfully");
    }
}
