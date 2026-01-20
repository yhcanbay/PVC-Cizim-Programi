package com.yhcanbay.PvcApp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class DtoCompanyInformation {
    private Long companyInformationId;

    private String companyName;

    private String companyPhoneNumber;

    private String companyAddress;

    private Long companyUserId;
}
