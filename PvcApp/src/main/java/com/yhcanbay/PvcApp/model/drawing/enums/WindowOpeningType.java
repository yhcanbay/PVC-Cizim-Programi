package com.yhcanbay.PvcApp.model.drawing.enums;

import com.yhcanbay.PvcApp.model.Product;

public enum WindowOpeningType {
  SAGA_TEK(Product.TEK_ACILIM_ISPANYOLET),
  SOLA_TEK(Product.TEK_ACILIM_ISPANYOLET),
  SAGA_CIFT(Product.CIFT_ACILIM_AKSESUARI),
  SOLA_CIFT(Product.CIFT_ACILIM_AKSESUARI),
  VASISTAS(Product.VASISTAS_AKSESUARI);

  public final Product accessory;

  WindowOpeningType(Product accessory) {
    this.accessory = accessory;
  }
}
