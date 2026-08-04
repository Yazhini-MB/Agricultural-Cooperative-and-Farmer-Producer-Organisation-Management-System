package com.agco.backend.dto.request;

import com.agco.backend.enums.MemberStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MemberRequest {

    @NotBlank
    private String memberId;

    @NotBlank
    private String name;

    @NotBlank
    @Size(min = 10, max = 10)
    private String phone;

    @NotBlank
    private String village;

    @NotNull
    @Positive
    private Double landHoldingAcres;

    @NotNull
    @PositiveOrZero
    private Double shareCapital;

    @NotNull
    private LocalDate joiningDate;

    @NotNull
    private MemberStatus status;
}
