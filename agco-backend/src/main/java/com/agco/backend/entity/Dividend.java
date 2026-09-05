package com.agco.backend.entity;

import com.agco.backend.enums.DividendStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "dividends")
public class Dividend {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "dividend_number", unique = true, nullable = false)
    private String dividendNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @Column(name = "financial_year", nullable = false)
    private String financialYear;

    @Column(name = "dividend_percentage", nullable = false)
    private BigDecimal dividendPercentage;

    @Column(name = "share_capital_amount", nullable = false)
    private BigDecimal shareCapitalAmount;

    @Column(name = "dividend_amount", nullable = false)
    private BigDecimal dividendAmount;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private DividendStatus status;

    @Column(name = "declaration_date")
    private LocalDate declarationDate;

    @Column(name = "payment_date")
    private LocalDate paymentDate;

    @Column(name = "remarks")
    private String remarks;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public Dividend() {
    }

    public Dividend(Long id, String dividendNumber, Member member, String financialYear, BigDecimal dividendPercentage, BigDecimal shareCapitalAmount, BigDecimal dividendAmount, DividendStatus status, LocalDate declarationDate, LocalDate paymentDate, String remarks, LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.id = id;
        this.dividendNumber = dividendNumber;
        this.member = member;
        this.financialYear = financialYear;
        this.dividendPercentage = dividendPercentage;
        this.shareCapitalAmount = shareCapitalAmount;
        this.dividendAmount = dividendAmount;
        this.status = status;
        this.declarationDate = declarationDate;
        this.paymentDate = paymentDate;
        this.remarks = remarks;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
        if (this.declarationDate == null) {
            this.declarationDate = LocalDate.now();
        }
        if (this.status == null) {
            this.status = DividendStatus.PENDING;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getDividendNumber() {
        return dividendNumber;
    }

    public void setDividendNumber(String dividendNumber) {
        this.dividendNumber = dividendNumber;
    }

    public Member getMember() {
        return member;
    }

    public void setMember(Member member) {
        this.member = member;
    }

    public String getFinancialYear() {
        return financialYear;
    }

    public void setFinancialYear(String financialYear) {
        this.financialYear = financialYear;
    }

    public BigDecimal getDividendPercentage() {
        return dividendPercentage;
    }

    public void setDividendPercentage(BigDecimal dividendPercentage) {
        this.dividendPercentage = dividendPercentage;
    }

    public BigDecimal getShareCapitalAmount() {
        return shareCapitalAmount;
    }

    public void setShareCapitalAmount(BigDecimal shareCapitalAmount) {
        this.shareCapitalAmount = shareCapitalAmount;
    }

    public BigDecimal getDividendAmount() {
        return dividendAmount;
    }

    public void setDividendAmount(BigDecimal dividendAmount) {
        this.dividendAmount = dividendAmount;
    }

    public DividendStatus getStatus() {
        return status;
    }

    public void setStatus(DividendStatus status) {
        this.status = status;
    }

    public LocalDate getDeclarationDate() {
        return declarationDate;
    }

    public void setDeclarationDate(LocalDate declarationDate) {
        this.declarationDate = declarationDate;
    }

    public LocalDate getPaymentDate() {
        return paymentDate;
    }

    public void setPaymentDate(LocalDate paymentDate) {
        this.paymentDate = paymentDate;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
