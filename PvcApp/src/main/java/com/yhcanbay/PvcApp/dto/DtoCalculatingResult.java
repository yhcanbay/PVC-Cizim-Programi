package com.yhcanbay.PvcApp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class DtoCalculatingResult {

    // Profile types (replacing DOGRAMA_PROFILI)
    private float WIN60;

    private float WIN70;

    private float SURME;

    private float CIFT_ACILIM_AKSESUARI;

    private float KAPI_PROFILI;

    private float KILITLI_KAPI_KILIDI;

    private float BALKON_KILIDI;

    private float WC_KILIDI;

    private float IC_KAPI_KILIDI;

    private float VASISTAS_AKSESUARI;

    private float TEK_CAM;

    private float CIFT_CAM;

    private float TEK_ACILIM_ISPANYOLET;

    private float ISI_CAM;

    private float BUZLU_ISI_CAM;

    private float BUZLU_TEK_CAM;

    private float LAMBIRI;

    private float MONTAJ_MALZEMESI;

    private float SINERJI_CAM; // Fixed: was SINERJI

    private float SIVA_TAMIRI;

    private float BUZLU_CIFT_CAM;

    private float MERMER;

    private float NAKLIYE;

    // Transient field for passing profile type context during calculation
    // Not included in quote output
    private transient String currentProfileType;
}
