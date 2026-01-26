package com.yhcanbay.PvcApp.model.drawing;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.yhcanbay.PvcApp.dto.DtoCalculatingResult;
import com.yhcanbay.PvcApp.model.drawing.enums.Direction;
import com.yhcanbay.PvcApp.repository.PriceListRepository;

import lombok.Builder;
import lombok.Data;
import lombok.extern.jackson.Jacksonized;

@Data
@Builder
@Jacksonized
@JsonIgnoreProperties(ignoreUnknown = true)
public class Slat implements IObject {

    @JsonProperty("tip")
    private String type;

    @JsonProperty("genislik")
    private int width;

    @JsonProperty("yukseklik")
    private int height;

    @JsonProperty("oran")
    private float ratio;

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
    public DtoCalculatingResult hesapla(DtoCalculatingResult dtoCalculatingResult) {
        float amount = 0;

        Direction directionEnum = getDirectionEnum();

        if (directionEnum == Direction.YATAY) {
            // Convert mm to meters: 1500mm = 1.5m
            amount = ((float) width) / 1000;
        } else if (directionEnum == Direction.DIKEY) {
            // Convert mm to meters: 1200mm = 1.2m
            amount = ((float) height) / 1000;
        }

        // Slat is always part of frame profile
        // Use profile type and color from parent Frame context
        String profileType = dtoCalculatingResult.getCurrentProfileType();
        String profileColor = dtoCalculatingResult.getCurrentProfileColor();

        if (profileType != null && profileColor != null) {
            String coloredKey = profileType + "_" + profileColor;

            switch (coloredKey) {
                case "WIN60_BEYAZ":
                    dtoCalculatingResult.setWIN60_BEYAZ(dtoCalculatingResult.getWIN60_BEYAZ() + amount);
                    break;
                case "WIN60_KAHVERENGI":
                    dtoCalculatingResult.setWIN60_KAHVERENGI(dtoCalculatingResult.getWIN60_KAHVERENGI() + amount);
                    break;
                case "WIN60_ANTRASIT":
                    dtoCalculatingResult.setWIN60_ANTRASIT(dtoCalculatingResult.getWIN60_ANTRASIT() + amount);
                    break;
                case "WIN70_BEYAZ":
                    dtoCalculatingResult.setWIN70_BEYAZ(dtoCalculatingResult.getWIN70_BEYAZ() + amount);
                    break;
                case "WIN70_KAHVERENGI":
                    dtoCalculatingResult.setWIN70_KAHVERENGI(dtoCalculatingResult.getWIN70_KAHVERENGI() + amount);
                    break;
                case "WIN70_ANTRASIT":
                    dtoCalculatingResult.setWIN70_ANTRASIT(dtoCalculatingResult.getWIN70_ANTRASIT() + amount);
                    break;
                case "SURME_BEYAZ":
                    dtoCalculatingResult.setSURME_BEYAZ(dtoCalculatingResult.getSURME_BEYAZ() + amount);
                    break;
                case "SURME_KAHVERENGI":
                    dtoCalculatingResult.setSURME_KAHVERENGI(dtoCalculatingResult.getSURME_KAHVERENGI() + amount);
                    break;
                case "SURME_ANTRASIT":
                    dtoCalculatingResult.setSURME_ANTRASIT(dtoCalculatingResult.getSURME_ANTRASIT() + amount);
                    break;
                default:
                    dtoCalculatingResult.setWIN60_BEYAZ(dtoCalculatingResult.getWIN60_BEYAZ() + amount);
                    break;
            }
        } else {
            // Fallback to WIN60_BEYAZ
            dtoCalculatingResult.setWIN60_BEYAZ(dtoCalculatingResult.getWIN60_BEYAZ() + amount);
        }

        dtoCalculatingResult = part1.hesapla(dtoCalculatingResult);
        dtoCalculatingResult = part2.hesapla(dtoCalculatingResult);

        return dtoCalculatingResult;
    }

    private Direction getDirectionEnum() {
        if (direction == null || direction.isEmpty()) {
            return null;
        }

        try {
            return Direction.valueOf(direction);
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
