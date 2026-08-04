package com.agco.backend.dto.response;

import com.agco.backend.enums.MemberStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MemberResponse {

    private Long id;
    private String memberId;
    private String name;
    private String phone;
    private String village;
    private Double landHoldingAcres;
    private Double shareCapital;
    private LocalDate joiningDate;
    private MemberStatus status;
}
