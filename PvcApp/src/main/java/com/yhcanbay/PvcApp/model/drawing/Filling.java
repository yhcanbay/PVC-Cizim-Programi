package com.yhcanbay.PvcApp.model.drawing;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class Filling {

    private String type;

    private String fillingType;

    private int width;

    private int height;
}
