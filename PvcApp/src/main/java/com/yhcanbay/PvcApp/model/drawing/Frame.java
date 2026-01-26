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

        // Set context for child calculations (Sash, Slat, etc.)
        dtoCalculatingResult.setCurrentProfileType(profileToUse);
        dtoCalculatingResult.setCurrentProfileColor(profileColor != null ? profileColor : "BEYAZ");

        // Build color-based key: "WIN60_BEYAZ", "WIN70_KAHVERENGI", etc.
        String coloredKey = profileToUse + "_" + dtoCalculatingResult.getCurrentProfileColor();

        // Add frame perimeter to appropriate color-based profile field
        switch (coloredKey) {
            case "WIN60_BEYAZ":
                dtoCalculatingResult.setWIN60_BEYAZ(dtoCalculatingResult.getWIN60_BEYAZ() + framePerimeter);
                break;
            case "WIN60_KAHVERENGI":
                dtoCalculatingResult.setWIN60_KAHVERENGI(dtoCalculatingResult.getWIN60_KAHVERENGI() + framePerimeter);
                break;
            case "WIN60_ANTRASIT":
                dtoCalculatingResult.setWIN60_ANTRASIT(dtoCalculatingResult.getWIN60_ANTRASIT() + framePerimeter);
                break;
            case "WIN70_BEYAZ":
                dtoCalculatingResult.setWIN70_BEYAZ(dtoCalculatingResult.getWIN70_BEYAZ() + framePerimeter);
                break;
            case "WIN70_KAHVERENGI":
                dtoCalculatingResult.setWIN70_KAHVERENGI(dtoCalculatingResult.getWIN70_KAHVERENGI() + framePerimeter);
                break;
            case "WIN70_ANTRASIT":
                dtoCalculatingResult.setWIN70_ANTRASIT(dtoCalculatingResult.getWIN70_ANTRASIT() + framePerimeter);
                break;
            case "SURME_BEYAZ":
                dtoCalculatingResult.setSURME_BEYAZ(dtoCalculatingResult.getSURME_BEYAZ() + framePerimeter);
                break;
            case "SURME_KAHVERENGI":
                dtoCalculatingResult.setSURME_KAHVERENGI(dtoCalculatingResult.getSURME_KAHVERENGI() + framePerimeter);
                break;
            case "SURME_ANTRASIT":
                dtoCalculatingResult.setSURME_ANTRASIT(dtoCalculatingResult.getSURME_ANTRASIT() + framePerimeter);
                break;
            default:
                // Unknown color/profile combination, default to WIN60_BEYAZ
                dtoCalculatingResult.setWIN60_BEYAZ(dtoCalculatingResult.getWIN60_BEYAZ() + framePerimeter);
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
