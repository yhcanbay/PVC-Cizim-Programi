package com.yhcanbay.PvcApp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

@Data
@AllArgsConstructor
@NoArgsConstructor
@SuperBuilder
@EqualsAndHashCode(callSuper = true)
public class DtoPvcMeasure extends DtoMeasure {
    private int en;
    private int boy;
    private String drawingData;
    private int miktar;
}
