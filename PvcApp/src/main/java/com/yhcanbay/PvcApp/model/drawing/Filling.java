package com.yhcanbay.PvcApp.model.drawing;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.yhcanbay.PvcApp.dto.DtoCalculatingResult;

import lombok.Builder;
import lombok.Data;
import lombok.extern.jackson.Jacksonized;

@Data
@Builder
@Jacksonized
@JsonIgnoreProperties(ignoreUnknown = true)
public class Filling implements IObject {

    @JsonProperty("tip")
    private String type;

    @JsonProperty("dolguTipi")
    private String fillingType;

    @JsonProperty("genislik")
    private int width;

    @JsonProperty("yukseklik")
    private int height;

    @Override
    public DtoCalculatingResult hesapla(DtoCalculatingResult list) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'hesapla'");
    }

}
