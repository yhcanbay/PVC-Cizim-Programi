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

        return dtoCalculatingResult;
    }

    private DtoCalculatingResult pencereHesapla(DtoCalculatingResult dtoCalculatingResult) {
        WindowOpeningType openingTypeEnum = getWindowOpeningTypeEnum();

        if (openingTypeEnum != null) {
            openingTypeEnum.calculateAccessories(dtoCalculatingResult);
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
