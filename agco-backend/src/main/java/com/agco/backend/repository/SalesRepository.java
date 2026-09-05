package com.agco.backend.repository;

import com.agco.backend.entity.Sales;
import com.agco.backend.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SalesRepository extends JpaRepository<Sales, Long> {

    Optional<Sales> findByOrderNumber(String orderNumber);

    boolean existsByOrderNumber(String orderNumber);

    List<Sales> findByWarehouseId(Long warehouseId);

    List<Sales> findByPaymentStatus(PaymentStatus paymentStatus);
}
