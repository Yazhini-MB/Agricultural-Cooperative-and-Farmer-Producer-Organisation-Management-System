package com.agco.backend.repository;

import com.agco.backend.entity.Commodity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CommodityRepository extends JpaRepository<Commodity, Long> {

    Optional<Commodity> findByCommodityCode(String commodityCode);

    boolean existsByCommodityCode(String commodityCode);

    List<Commodity> findByCategory(String category);

    List<Commodity> findByStatus(String status);
}
