package com.yhcanbay.PvcApp.model.drawing;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.yhcanbay.PvcApp.dto.DtoCalculatingResult;
import com.yhcanbay.PvcApp.repository.PriceListRepository;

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

    private PriceListRepository priceListRepository;

    @Override
    public DtoCalculatingResult hesapla(DtoCalculatingResult list) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'hesapla'");
    }

    
}
