package com.yhcanbay.PvcApp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class DtoCustomer {
    private Long customerId;
    private String firstName;
    private String lastName;
    private String phoneNumber;
    private Long companyUserId;
}
