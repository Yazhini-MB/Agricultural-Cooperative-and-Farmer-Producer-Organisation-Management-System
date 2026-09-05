package com.agco.backend.repository;

import com.agco.backend.entity.CollectionCenter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CollectionCenterRepository extends JpaRepository<CollectionCenter, Long> {

    Optional<CollectionCenter> findByCenterCode(String centerCode);

    boolean existsByCenterCode(String centerCode);

    List<CollectionCenter> findByStatus(String status);
}
