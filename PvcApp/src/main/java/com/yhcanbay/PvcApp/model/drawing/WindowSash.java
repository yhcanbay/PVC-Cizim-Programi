package com.yhcanbay.PvcApp.model.drawing;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class WindowSash extends Sash{

    private String windowType;
}
