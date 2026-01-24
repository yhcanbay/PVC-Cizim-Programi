package com.yhcanbay.PvcApp.model.drawing;

import lombok.Data;

@Data
public abstract class Sash implements IObject { //Kanat

    private String type;

    private int width;

    private int height;

    private String sashType;

    private IObject contents;
}
