package com.yhcanbay.PvcApp.model.drawing;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.yhcanbay.PvcApp.dto.DtoCalculatingResult;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class Sash implements IObject { // Kanat

    @JsonProperty("tip")
    private String type;

    @JsonProperty("genislik")
    private int width;

    @JsonProperty("yukseklik")
    private int height;

    @JsonProperty("kanatTipi")
    private String sashType; // "PENCERE" or "KAPI"

    @JsonProperty("pencereAcilimTipi")
    private String windowOpeningType; // Only for PENCERE type

    @JsonProperty("kapiAcilimTipi")
    private String doorOpeningType; // Only for KAPI type

    @JsonProperty("icerik")
    private IObject contents;

    @Override
    public DtoCalculatingResult hesapla(DtoCalculatingResult list) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'hesapla'");
    }

    
}
