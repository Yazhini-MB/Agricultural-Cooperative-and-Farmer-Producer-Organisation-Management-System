package com.agco.backend.service;

import com.agco.backend.dto.request.PaymentRequest;
import com.agco.backend.dto.response.PaymentResponse;

import java.util.List;

public interface PaymentService {

    PaymentResponse createPayment(PaymentRequest request);

    List<PaymentResponse> getAllPayments();

    PaymentResponse getPaymentById(Long id);

    PaymentResponse updatePayment(Long id, PaymentRequest request);

    void deletePayment(Long id);
}
