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

    // Profile types - Color Based (replacing single WIN60, WIN70, SURME)
    private float WIN60_BEYAZ;
    private float WIN60_KAHVERENGI;
    private float WIN60_ANTRASIT;

    private float WIN70_BEYAZ;
    private float WIN70_KAHVERENGI;
    private float WIN70_ANTRASIT;

    private float SURME_BEYAZ;
    private float SURME_KAHVERENGI;
    private float SURME_ANTRASIT;

    private float CIFT_ACILIM_AKSESUARI;

    private float KAPI_PROFILI_BEYAZ;
    private float KAPI_PROFILI_KAHVERENGI;
    private float KAPI_PROFILI_ANTRASIT;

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

    // Transient fields for passing context during calculation
    // Not included in quote output
    private transient String currentProfileType; // WIN60, WIN70, SURME
    private transient String currentProfileColor; // BEYAZ, KAHVERENGI, ANTRASIT
}
