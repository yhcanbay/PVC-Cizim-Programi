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
        // Use profile type from parent Frame context
        String profileType = dtoCalculatingResult.getCurrentProfileType();

        if (profileType != null) {
            switch (profileType) {
                case "WIN60":
                    dtoCalculatingResult.setWIN60(dtoCalculatingResult.getWIN60() + amount);
                    break;
                case "WIN70":
                    dtoCalculatingResult.setWIN70(dtoCalculatingResult.getWIN70() + amount);
                    break;
                case "SURME":
                    dtoCalculatingResult.setSURME(dtoCalculatingResult.getSURME() + amount);
                    break;
                default:
                    dtoCalculatingResult.setWIN60(dtoCalculatingResult.getWIN60() + amount);
                    break;
            }
        } else {
            // Fallback to WIN60
            dtoCalculatingResult.setWIN60(dtoCalculatingResult.getWIN60() + amount);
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
