package com.yhcanbay.PvcApp.model.drawing;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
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

    @JsonProperty("kapiAcilimTipi")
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

        // Add wing profile for doors: perimeter in meters
        float wingPerimeter = (width * 2 + height * 2) / 1000f;
        dtoCalculatingResult.setKAPI_PROFILI(
                dtoCalculatingResult.getKAPI_PROFILI() + wingPerimeter);

        return dtoCalculatingResult;
    }

    private DtoCalculatingResult pencereHesapla(DtoCalculatingResult dtoCalculatingResult) {
        WindowOpeningType openingTypeEnum = getWindowOpeningTypeEnum();

        if (openingTypeEnum != null) {
            openingTypeEnum.calculateAccessories(dtoCalculatingResult);
        }

        // Add wing profile for windows: perimeter in meters
        // Use profile type from parent Frame context
        float wingPerimeter = (width * 2 + height * 2) / 1000f;
        String profileType = dtoCalculatingResult.getCurrentProfileType();

        if (profileType != null) {
            switch (profileType) {
                case "WIN60":
                    dtoCalculatingResult.setWIN60(dtoCalculatingResult.getWIN60() + wingPerimeter);
                    break;
                case "WIN70":
                    dtoCalculatingResult.setWIN70(dtoCalculatingResult.getWIN70() + wingPerimeter);
                    break;
                case "SURME":
                    dtoCalculatingResult.setSURME(dtoCalculatingResult.getSURME() + wingPerimeter);
                    break;
                default:
                    dtoCalculatingResult.setWIN60(dtoCalculatingResult.getWIN60() + wingPerimeter);
                    break;
            }
        } else {
            // Fallback to WIN60
            dtoCalculatingResult.setWIN60(dtoCalculatingResult.getWIN60() + wingPerimeter);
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
