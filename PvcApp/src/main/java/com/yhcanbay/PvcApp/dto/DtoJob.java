package com.yhcanbay.PvcApp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class DtoJob {
    private Long jobId;
    private String jobName;
    private String jobAddress;
    private String stateName;
    private Long customerId;
}
