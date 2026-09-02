package com.agco.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "land_holdings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LandHolding {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = false)
    @NotNull(message = "Member is required")
    private Member member;

    @NotBlank(message = "Survey number is required")
    @Column(name = "survey_number", nullable = false)
    private String surveyNumber;

    @Column(name = "passbook_number")
    private String passbookNumber;

    @NotNull(message = "Area in acres is required")
    @Positive(message = "Area in acres must be greater than zero")
    @Column(name = "area_in_acres", nullable = false, precision = 10, scale = 2)
    private BigDecimal areaInAcres;

    @PositiveOrZero(message = "Cultivable area must be positive or zero")
    @Column(name = "cultivable_area", precision = 10, scale = 2)
    private BigDecimal cultivableArea;

    @Column(name = "irrigation_type")
    private String irrigationType;

    @Column(name = "soil_type")
    private String soilType;

    @Column(name = "ownership_type")
    private String ownershipType;

    @Column(name = "location")
    private String location;

    @Column(name = "district")
    private String district;

    @Column(name = "state")
    private String state;

    @Column(name = "pincode", length = 10)
    private String pincode;

    @Column(name = "remarks")
    private String remarks;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
