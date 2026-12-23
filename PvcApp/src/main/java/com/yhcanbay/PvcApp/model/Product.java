package com.yhcanbay.PvcApp.model;

import java.math.BigDecimal;

/**
 * Everything a quote can contain, in the order it is printed. The names are the codes stored in
 * price lists; the unit and price are what a new firm starts with.
 */
public enum Product {
  WIN70_BEYAZ("mtul", 244),
  WIN70_KAHVERENGI("mtul", 260),
  WIN70_ANTRASIT("mtul", 270),
  WIN60_BEYAZ("mtul", 234),
  WIN60_KAHVERENGI("mtul", 250),
  WIN60_ANTRASIT("mtul", 260),
  SURME_BEYAZ("mtul", 234),
  SURME_KAHVERENGI("mtul", 250),
  SURME_ANTRASIT("mtul", 260),
  KAPI_PROFILI_BEYAZ("mtul", 234),
  KAPI_PROFILI_KAHVERENGI("mtul", 250),
  KAPI_PROFILI_ANTRASIT("mtul", 260),
  TEK_ACILIM_ISPANYOLET("adet", 234),
  CIFT_ACILIM_AKSESUARI("adet", 39),
  VASISTAS_AKSESUARI("adet", 234),
  KILITLI_KAPI_KILIDI("adet", 234),
  WC_KILIDI("adet", 234),
  BALKON_KILIDI("adet", 300),
  IC_KAPI_KILIDI("adet", 234),
  ISI_CAM("m2", 234),
  SINERJI("m2", 234),
  CIFT_CAM("m2", 234),
  TEK_CAM("m2", 234),
  BUZLU_ISI_CAM("m2", 1),
  BUZLU_CIFT_CAM("m2", 500),
  BUZLU_TEK_CAM("m2", 2),
  LAMBIRI("m2", 234),
  MONTAJ_MALZEMESI("takim", 234),
  NAKLIYE("adet", 234),
  MERMER("m2", 234),
  SIVA_TAMIRI("m2", 234);

  public final String unit;
  public final BigDecimal startPrice;

  Product(String unit, int startPrice) {
    this.unit = unit;
    this.startPrice = BigDecimal.valueOf(startPrice);
  }

  /** Every product sold by the metre is a profile. */
  public boolean isProfile() {
    return unit.equals("mtul");
  }
}
