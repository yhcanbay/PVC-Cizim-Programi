package com.yhcanbay.PvcApp.model.drawing.enums;

import com.yhcanbay.PvcApp.model.Product;

public enum DoorOpeningType {
  BALKON_SAGA(Product.BALKON_KILIDI),
  BALKON_SOLA(Product.BALKON_KILIDI),
  KILITLI_SAGA(Product.KILITLI_KAPI_KILIDI),
  KILITLI_SOLA(Product.KILITLI_KAPI_KILIDI),
  IC_SAGA(Product.IC_KAPI_KILIDI),
  IC_SOLA(Product.IC_KAPI_KILIDI),
  WC_SAGA(Product.WC_KILIDI),
  WC_SOLA(Product.WC_KILIDI);

  public final Product lock;

  DoorOpeningType(Product lock) {
    this.lock = lock;
  }
}
