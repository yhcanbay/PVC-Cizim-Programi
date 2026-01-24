package com.yhcanbay.PvcApp.model.drawing;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Data;
import lombok.extern.jackson.Jacksonized;

@Data
@Builder
@Jacksonized
@JsonIgnoreProperties(ignoreUnknown = true)
public class Slat implements IObject {// Kayıt

    @JsonProperty("tip")
    private String type;

    @JsonProperty("genislik")
    private int width;

    @JsonProperty("yukseklik")
    private int height;

    @JsonProperty("oran")
    private float ratio; // oran

    @JsonProperty("splitOffset")
    private int splitOffset;

    @JsonProperty("yon")
    private String direction;

    @JsonProperty("parca1")
    private IObject part1;

    @JsonProperty("parca2")
    private IObject part2;
}
