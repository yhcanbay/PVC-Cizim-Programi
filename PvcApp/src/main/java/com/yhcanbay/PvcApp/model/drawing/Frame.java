package com.yhcanbay.PvcApp.model.drawing;

import java.util.List;
import java.util.Optional;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.yhcanbay.PvcApp.dto.DtoCalculatingResult;
import com.yhcanbay.PvcApp.entity.PriceList;
import com.yhcanbay.PvcApp.repository.PriceListRepository;

import lombok.Builder;
import lombok.Data;
import lombok.extern.jackson.Jacksonized;

@Data
@Builder
@Jacksonized
@JsonIgnoreProperties(ignoreUnknown = true)
public class Frame implements IObject {

    @JsonProperty("tip")
    private String type;

    @JsonProperty("genislik")
    private int width;

    @JsonProperty("yukseklik")
    private int height;

    @JsonProperty("profilSerisi")
    private String profileSeries;

    @JsonProperty("profilTipi")
    private String profileType;

    @JsonProperty("profilRengi")
    private String profileColor;

    @JsonProperty("icerik")
    private IObject contents;

    private PriceListRepository priceListRepository;

    @Override
    public DtoCalculatingResult hesapla(DtoCalculatingResult dtoCalculatingResult ){
        
        dtoCalculatingResult.setDOGRAMA_PROFILI((width*2 + height*2)/100);

        contents.hesapla(dtoCalculatingResult);
        
        return dtoCalculatingResult;
    }
}
