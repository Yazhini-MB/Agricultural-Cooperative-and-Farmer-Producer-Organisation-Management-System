package com.agco.backend.service.impl;

import com.agco.backend.dto.request.PaymentRequest;
import com.agco.backend.dto.response.PaymentResponse;
import com.agco.backend.entity.Member;
import com.agco.backend.entity.Payment;
import com.agco.backend.exception.ResourceNotFoundException;
import com.agco.backend.mapper.PaymentMapper;
import com.agco.backend.repository.MemberRepository;
import com.agco.backend.repository.PaymentRepository;
import com.agco.backend.service.PaymentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final MemberRepository memberRepository;

    public PaymentServiceImpl(PaymentRepository paymentRepository, MemberRepository memberRepository) {
        this.paymentRepository = paymentRepository;
        this.memberRepository = memberRepository;
    }

    @Override
    @Transactional
    public PaymentResponse createPayment(PaymentRequest request) {
        Member member = null;
        if (request.getMemberId() != null) {
            member = memberRepository.findById(request.getMemberId())
                    .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + request.getMemberId()));
        }

        if (paymentRepository.existsByPaymentReference(request.getPaymentReference())) {
            throw new IllegalArgumentException("Payment reference already exists: " + request.getPaymentReference());
        }

        Payment payment = PaymentMapper.toEntity(request);
        payment.setMember(member);

        Payment savedPayment = paymentRepository.save(payment);
        return PaymentMapper.toResponse(savedPayment);
    }

    @Override
    public List<PaymentResponse> getAllPayments() {
        return paymentRepository.findAll()
                .stream()
                .map(PaymentMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public PaymentResponse getPaymentById(Long id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with id: " + id));
        return PaymentMapper.toResponse(payment);
    }

    @Override
    @Transactional
    public PaymentResponse updatePayment(Long id, PaymentRequest request) {
        Payment existingPayment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with id: " + id));

        Member member = null;
        if (request.getMemberId() != null) {
            member = memberRepository.findById(request.getMemberId())
                    .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + request.getMemberId()));
        }

        if (!existingPayment.getPaymentReference().equals(request.getPaymentReference())
                && paymentRepository.existsByPaymentReference(request.getPaymentReference())) {
            throw new IllegalArgumentException("Payment reference already exists: " + request.getPaymentReference());
        }

        existingPayment.setPaymentReference(request.getPaymentReference());
        existingPayment.setMember(member);
        existingPayment.setAmount(request.getAmount() != null ? BigDecimal.valueOf(request.getAmount()) : null);
        existingPayment.setType(request.getType());
        existingPayment.setPaymentMode(request.getPaymentMode());
        existingPayment.setPaymentStatus(request.getPaymentStatus());
        existingPayment.setPaymentDate(request.getPaymentDate());
        existingPayment.setReferenceId(request.getReferenceId());
        existingPayment.setReferenceType(request.getReferenceType());
        existingPayment.setRemarks(request.getRemarks());

        Payment updatedPayment = paymentRepository.save(existingPayment);
        return PaymentMapper.toResponse(updatedPayment);
    }

    @Override
    @Transactional
    public void deletePayment(Long id) {
        if (!paymentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Payment not found with id: " + id);
        }
        paymentRepository.deleteById(id);
    }
}
