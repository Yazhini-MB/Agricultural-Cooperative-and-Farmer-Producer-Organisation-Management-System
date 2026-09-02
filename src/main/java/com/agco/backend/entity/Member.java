package com.agco.backend.entity;

import com.agco.backend.enums.MemberStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "members")
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String memberId;

    private String name;

    @Column(unique = true)
    private String phone;

    private String village;

    private BigDecimal landHoldingAcres;

    private BigDecimal shareCapital;

    private LocalDate joiningDate;

    @Enumerated(EnumType.STRING)
    private MemberStatus status;

    public Member() {
    }

    public Member(Long id, String memberId, String name, String phone, String village, BigDecimal landHoldingAcres, BigDecimal shareCapital, LocalDate joiningDate, MemberStatus status) {
        this.id = id;
        this.memberId = memberId;
        this.name = name;
        this.phone = phone;
        this.village = village;
        this.landHoldingAcres = landHoldingAcres;
        this.shareCapital = shareCapital;
        this.joiningDate = joiningDate;
        this.status = status;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getMemberId() {
        return memberId;
    }

    public void setMemberId(String memberId) {
        this.memberId = memberId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getVillage() {
        return village;
    }

    public void setVillage(String village) {
        this.village = village;
    }

    public BigDecimal getLandHoldingAcres() {
        return landHoldingAcres;
    }

    public void setLandHoldingAcres(BigDecimal landHoldingAcres) {
        this.landHoldingAcres = landHoldingAcres;
    }

    public BigDecimal getShareCapital() {
        return shareCapital;
    }

    public void setShareCapital(BigDecimal shareCapital) {
        this.shareCapital = shareCapital;
    }

    public LocalDate getJoiningDate() {
        return joiningDate;
    }

    public void setJoiningDate(LocalDate joiningDate) {
        this.joiningDate = joiningDate;
    }

    public MemberStatus getStatus() {
        return status;
    }

    public void setStatus(MemberStatus status) {
        this.status = status;
    }
}
