package com.agco.backend.service;

import com.agco.backend.dto.request.ShareCapitalRequest;
import com.agco.backend.dto.response.ShareCapitalResponse;

import java.util.List;

public interface ShareCapitalService {

    ShareCapitalResponse createShareCapital(ShareCapitalRequest request);

    List<ShareCapitalResponse> getAllShareCapital();

    ShareCapitalResponse getShareCapitalById(Long id);

    List<ShareCapitalResponse> getShareCapitalByMember(Long memberId);

    ShareCapitalResponse updateShareCapital(Long id, ShareCapitalRequest request);

    void deleteShareCapital(Long id);
}
