package com.agco.backend.repository;

import com.agco.backend.entity.Inventory;
import com.agco.backend.entity.Warehouse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InventoryRepository extends JpaRepository<Inventory, Long> {

    List<Inventory> findByWarehouse(Warehouse warehouse);

    List<Inventory> findByWarehouseId(Long warehouseId);

    Optional<Inventory> findByItemCode(String itemCode);

    boolean existsByItemCode(String itemCode);

    List<Inventory> findByCropName(String cropName);
}
