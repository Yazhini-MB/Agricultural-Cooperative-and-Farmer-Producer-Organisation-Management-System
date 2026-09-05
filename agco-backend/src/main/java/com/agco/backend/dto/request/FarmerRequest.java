package com.agco.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public class FarmerRequest {

    @NotNull
    private Long memberId;

    @NotBlank
    @Size(min = 12, max = 12)
    private String aadhaarNumber;

    @NotBlank
    private String bankAccountNumber;

    @NotBlank
    private String ifscCode;

    @NotBlank
    private String soilType;

    @NotBlank
    private String irrigationType;

    @NotBlank
    private String primaryCrop;

    @NotNull
    @PositiveOrZero
    private Double annualIncome;

    public FarmerRequest() {
    }

    public FarmerRequest(Long memberId, String aadhaarNumber, String bankAccountNumber, String ifscCode, String soilType, String irrigationType, String primaryCrop, Double annualIncome) {
        this.memberId = memberId;
        this.aadhaarNumber = aadhaarNumber;
        this.bankAccountNumber = bankAccountNumber;
        this.ifscCode = ifscCode;
        this.soilType = soilType;
        this.irrigationType = irrigationType;
        this.primaryCrop = primaryCrop;
        this.annualIncome = annualIncome;
    }

    public Long getMemberId() {
        return memberId;
    }

    public void setMemberId(Long memberId) {
        this.memberId = memberId;
    }

    public String getAadhaarNumber() {
        return aadhaarNumber;
    }

    public void setAadhaarNumber(String aadhaarNumber) {
        this.aadhaarNumber = aadhaarNumber;
    }

    public String getBankAccountNumber() {
        return bankAccountNumber;
    }

    public void setBankAccountNumber(String bankAccountNumber) {
        this.bankAccountNumber = bankAccountNumber;
    }

    public String getIfscCode() {
        return ifscCode;
    }

    public void setIfscCode(String ifscCode) {
        this.ifscCode = ifscCode;
    }

    public String getSoilType() {
        return soilType;
    }

    public void setSoilType(String soilType) {
        this.soilType = soilType;
    }

    public String getIrrigationType() {
        return irrigationType;
    }

    public void setIrrigationType(String irrigationType) {
        this.irrigationType = irrigationType;
    }

    public String getPrimaryCrop() {
        return primaryCrop;
    }

    public void setPrimaryCrop(String primaryCrop) {
        this.primaryCrop = primaryCrop;
    }

    public Double getAnnualIncome() {
        return annualIncome;
    }

    public void setAnnualIncome(Double annualIncome) {
        this.annualIncome = annualIncome;
    }
}
