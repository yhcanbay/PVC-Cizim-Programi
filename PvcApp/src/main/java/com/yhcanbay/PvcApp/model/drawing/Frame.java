package com.yhcanbay.PvcApp.model.drawing;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class Frame {

    private String type;

    private int width;

    private int height;

    private String profileSeries;

    private String profileType;

    private String profileColor;

    private IObject contents;
}
