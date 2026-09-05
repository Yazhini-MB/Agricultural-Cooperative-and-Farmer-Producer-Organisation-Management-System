package com.agco.backend.controller;

import com.agco.backend.dto.request.ShareCapitalRequest;
import com.agco.backend.dto.response.ShareCapitalResponse;
import com.agco.backend.service.ShareCapitalService;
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
@RequestMapping("/api/share-capital")
public class ShareCapitalController {

    private final ShareCapitalService shareCapitalService;

    public ShareCapitalController(ShareCapitalService shareCapitalService) {
        this.shareCapitalService = shareCapitalService;
    }

    @PostMapping
    public ResponseEntity<ShareCapitalResponse> createShareCapital(@Valid @RequestBody ShareCapitalRequest request) {
        return new ResponseEntity<>(
                shareCapitalService.createShareCapital(request),
                HttpStatus.CREATED
        );
    }

    @GetMapping
    public ResponseEntity<List<ShareCapitalResponse>> getAllShareCapital() {
        return ResponseEntity.ok(shareCapitalService.getAllShareCapital());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ShareCapitalResponse> getShareCapitalById(@PathVariable Long id) {
        return ResponseEntity.ok(shareCapitalService.getShareCapitalById(id));
    }

    @GetMapping("/member/{memberId}")
    public ResponseEntity<List<ShareCapitalResponse>> getShareCapitalByMember(@PathVariable Long memberId) {
        return ResponseEntity.ok(shareCapitalService.getShareCapitalByMember(memberId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ShareCapitalResponse> updateShareCapital(
            @PathVariable Long id,
            @Valid @RequestBody ShareCapitalRequest request) {

        return ResponseEntity.ok(shareCapitalService.updateShareCapital(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteShareCapital(@PathVariable Long id) {
        shareCapitalService.deleteShareCapital(id);
        return ResponseEntity.ok("Share capital record deleted successfully");
    }
}
