package com.yhcanbay.PvcApp.model.drawing;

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
    public DtoCalculatingResult hesapla(DtoCalculatingResult dtoCalculatingResult) {
        // Convert mm to meters: 1500mm = 1.5m
        float framePerimeter = (width * 2 + height * 2) / 1000f;

        // Map frontend profile series to backend types
        // Using profileSeries (profilSerisi) as requested by user
        String profileToUse = mapProfileSeries(profileSeries);
        dtoCalculatingResult.setCurrentProfileType(profileToUse);

        // Add to appropriate profile type based on profileSeries
        switch (profileToUse) {
            case "WIN60":
                dtoCalculatingResult.setWIN60(dtoCalculatingResult.getWIN60() + framePerimeter);
                break;
            case "WIN70":
                dtoCalculatingResult.setWIN70(dtoCalculatingResult.getWIN70() + framePerimeter);
                break;
            case "SURME":
                dtoCalculatingResult.setSURME(dtoCalculatingResult.getSURME() + framePerimeter);
                break;
            default:
                // Unknown profile type, default to WIN60
                dtoCalculatingResult.setWIN60(dtoCalculatingResult.getWIN60() + framePerimeter);
                break;
        }

        contents.hesapla(dtoCalculatingResult);
        return dtoCalculatingResult;
    }

    private String mapProfileSeries(String frontendSeries) {
        if (frontendSeries == null || frontendSeries.isEmpty()) {
            return "WIN60";
        }

        switch (frontendSeries.toUpperCase()) {
            case "WINAS_60":
                return "WIN60";
            case "WINAS_70":
                return "WIN70";
            case "SURME_SERISI":
                return "SURME";
            default:
                // Default fallback if series is unknown or different
                return "WIN60";
        }
    }
}
