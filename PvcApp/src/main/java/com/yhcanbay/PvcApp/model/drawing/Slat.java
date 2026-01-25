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
            amount = ((float) width) / 100;
        } else if (directionEnum == Direction.DIKEY) {
            amount = ((float) height) / 100;
        }

        dtoCalculatingResult.setDOGRAMA_PROFILI(
                dtoCalculatingResult.getDOGRAMA_PROFILI() + amount);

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
