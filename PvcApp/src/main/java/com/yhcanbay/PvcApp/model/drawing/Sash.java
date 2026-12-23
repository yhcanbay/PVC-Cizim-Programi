package com.yhcanbay.PvcApp.model.drawing;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonAlias;
import com.yhcanbay.PvcApp.dto.DtoCalculatingResult;
import com.yhcanbay.PvcApp.model.drawing.enums.DoorOpeningType;
import com.yhcanbay.PvcApp.model.drawing.enums.SashType;
import com.yhcanbay.PvcApp.model.drawing.enums.WindowOpeningType;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class Sash implements IObject {

    @JsonProperty("tip")
    private String type;

    @JsonProperty("genislik")
    private int width;

    @JsonProperty("yukseklik")
    private int height;

    @JsonProperty("kanatTipi")
    private String sashType;

    @JsonProperty("pencereAcilimTipi")
    private String windowOpeningType;

    @JsonProperty("kapiAcilimTipi") // Legacy
    @JsonAlias("kapiTipi") // Frontend uses this
    private String doorOpeningType;

    @JsonProperty("icerik")
    private IObject contents;

    @Override
    public DtoCalculatingResult hesapla(DtoCalculatingResult dtoCalculatingResult) {
        SashType typeEnum = getSashTypeEnum();

        if (typeEnum == SashType.KAPI) {
            kapiHesapla(dtoCalculatingResult);
        } else if (typeEnum == SashType.PENCERE) {
            pencereHesapla(dtoCalculatingResult);
        }

        if (contents != null) {
            contents.hesapla(dtoCalculatingResult);
        }

        return dtoCalculatingResult;
    }

    private DtoCalculatingResult kapiHesapla(DtoCalculatingResult dtoCalculatingResult) {
        DoorOpeningType doorTypeEnum = getDoorOpeningTypeEnum();

        if (doorTypeEnum != null) {
            doorTypeEnum.calculateAccessories(dtoCalculatingResult);
        }

        // Add wing profile for doors: perimeter in meters, priced by the colour of the parent Frame
        float wingPerimeter = (width * 2 + height * 2) / 1000f;
        String profileColor = dtoCalculatingResult.getCurrentProfileColor();

        switch (profileColor != null ? profileColor : "BEYAZ") {
            case "KAHVERENGI":
                dtoCalculatingResult.setKAPI_PROFILI_KAHVERENGI(
                        dtoCalculatingResult.getKAPI_PROFILI_KAHVERENGI() + wingPerimeter);
                break;
            case "ANTRASIT":
                dtoCalculatingResult.setKAPI_PROFILI_ANTRASIT(
                        dtoCalculatingResult.getKAPI_PROFILI_ANTRASIT() + wingPerimeter);
                break;
            default:
                dtoCalculatingResult.setKAPI_PROFILI_BEYAZ(
                        dtoCalculatingResult.getKAPI_PROFILI_BEYAZ() + wingPerimeter);
                break;
        }

        return dtoCalculatingResult;
    }

    private DtoCalculatingResult pencereHesapla(DtoCalculatingResult dtoCalculatingResult) {
        WindowOpeningType openingTypeEnum = getWindowOpeningTypeEnum();

        if (openingTypeEnum != null) {
            openingTypeEnum.calculateAccessories(dtoCalculatingResult);
        }

        // Add wing profile for windows: perimeter in meters
        // Use profile type and color from parent Frame context
        float wingPerimeter = (width * 2 + height * 2) / 1000f;
        String profileType = dtoCalculatingResult.getCurrentProfileType();
        String profileColor = dtoCalculatingResult.getCurrentProfileColor();

        if (profileType != null && profileColor != null) {
            String coloredKey = profileType + "_" + profileColor;

            switch (coloredKey) {
                case "WIN60_BEYAZ":
                    dtoCalculatingResult.setWIN60_BEYAZ(dtoCalculatingResult.getWIN60_BEYAZ() + wingPerimeter);
                    break;
                case "WIN60_KAHVERENGI":
                    dtoCalculatingResult
                            .setWIN60_KAHVERENGI(dtoCalculatingResult.getWIN60_KAHVERENGI() + wingPerimeter);
                    break;
                case "WIN60_ANTRASIT":
                    dtoCalculatingResult.setWIN60_ANTRASIT(dtoCalculatingResult.getWIN60_ANTRASIT() + wingPerimeter);
                    break;
                case "WIN70_BEYAZ":
                    dtoCalculatingResult.setWIN70_BEYAZ(dtoCalculatingResult.getWIN70_BEYAZ() + wingPerimeter);
                    break;
                case "WIN70_KAHVERENGI":
                    dtoCalculatingResult
                            .setWIN70_KAHVERENGI(dtoCalculatingResult.getWIN70_KAHVERENGI() + wingPerimeter);
                    break;
                case "WIN70_ANTRASIT":
                    dtoCalculatingResult.setWIN70_ANTRASIT(dtoCalculatingResult.getWIN70_ANTRASIT() + wingPerimeter);
                    break;
                case "SURME_BEYAZ":
                    dtoCalculatingResult.setSURME_BEYAZ(dtoCalculatingResult.getSURME_BEYAZ() + wingPerimeter);
                    break;
                case "SURME_KAHVERENGI":
                    dtoCalculatingResult
                            .setSURME_KAHVERENGI(dtoCalculatingResult.getSURME_KAHVERENGI() + wingPerimeter);
                    break;
                case "SURME_ANTRASIT":
                    dtoCalculatingResult.setSURME_ANTRASIT(dtoCalculatingResult.getSURME_ANTRASIT() + wingPerimeter);
                    break;
                default:
                    // Unknown combination, default to WIN60_BEYAZ
                    dtoCalculatingResult.setWIN60_BEYAZ(dtoCalculatingResult.getWIN60_BEYAZ() + wingPerimeter);
                    break;
            }
        } else {
            // Fallback to WIN60_BEYAZ if context is missing
            dtoCalculatingResult.setWIN60_BEYAZ(dtoCalculatingResult.getWIN60_BEYAZ() + wingPerimeter);
        }

        return dtoCalculatingResult;
    }

    private SashType getSashTypeEnum() {
        if (sashType == null || sashType.isEmpty()) {
            return null;
        }

        try {
            return SashType.valueOf(sashType);
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    private WindowOpeningType getWindowOpeningTypeEnum() {
        if (windowOpeningType == null || windowOpeningType.isEmpty()) {
            return null;
        }

        try {
            return WindowOpeningType.valueOf(windowOpeningType);
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    private DoorOpeningType getDoorOpeningTypeEnum() {
        if (doorOpeningType == null || doorOpeningType.isEmpty()) {
            return null;
        }

        try {
            return DoorOpeningType.valueOf(doorOpeningType);
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
