package com.yhcanbay.PvcApp.model.drawing;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.yhcanbay.PvcApp.dto.DtoCalculatingResult;

import lombok.Builder;
import lombok.Data;
import lombok.extern.jackson.Jacksonized;

@Data
@Builder
@Jacksonized
@JsonIgnoreProperties(ignoreUnknown = true)
public class Filling implements IObject {

    @JsonProperty("tip")
    private String type;

    @JsonProperty("dolguTipi")
    private String fillingType;

    @JsonProperty("genislik")
    private int width;

    @JsonProperty("yukseklik")
    private int height;

    @Override
    public DtoCalculatingResult hesapla(DtoCalculatingResult dtoCalculatingResult) {
        // Calculate glass area in m²: (1500mm × 1200mm) / 1,000,000 = 1.8 m²
        float glassArea = (width * height) / 1_000_000f;

        if (fillingType != null && !fillingType.isEmpty()) {
            switch (fillingType) {
                case "TEK_CAM":
                    dtoCalculatingResult.setTEK_CAM(
                            dtoCalculatingResult.getTEK_CAM() + glassArea);
                    break;
                case "CIFT_CAM":
                    dtoCalculatingResult.setCIFT_CAM(
                            dtoCalculatingResult.getCIFT_CAM() + glassArea);
                    break;
                case "ISI_CAM":
                    dtoCalculatingResult.setISI_CAM(
                            dtoCalculatingResult.getISI_CAM() + glassArea);
                    break;
                case "BUZLU_ISI_CAM":
                    dtoCalculatingResult.setBUZLU_ISI_CAM(
                            dtoCalculatingResult.getBUZLU_ISI_CAM() + glassArea);
                    break;
                case "BUZLU_TEK_CAM":
                    dtoCalculatingResult.setBUZLU_TEK_CAM(
                            dtoCalculatingResult.getBUZLU_TEK_CAM() + glassArea);
                    break;
                case "BUZLU_CIFT_CAM":
                    dtoCalculatingResult.setBUZLU_CIFT_CAM(
                            dtoCalculatingResult.getBUZLU_CIFT_CAM() + glassArea);
                    break;
                default:
                    // Unknown glass type, ignore
                    break;
            }
        }

        return dtoCalculatingResult;
    }
}
