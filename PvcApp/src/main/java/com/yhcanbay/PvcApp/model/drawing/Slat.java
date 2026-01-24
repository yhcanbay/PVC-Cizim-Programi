package com.yhcanbay.PvcApp.model.drawing;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class Slat implements IObject {//Kayıt    

    private String type;
    
    private int width;
    
    private int height;
    
    private float ratio; //oran

    private int splitOffset;

    private IObject part1;

    private IObject part2;
}
