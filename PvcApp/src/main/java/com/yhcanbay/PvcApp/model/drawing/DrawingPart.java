package com.yhcanbay.PvcApp.model.drawing;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.yhcanbay.PvcApp.model.Materials;

/** One node of a saved drawing. The JSON names are the ones the drawing editor writes. */
@JsonTypeInfo(
    use = JsonTypeInfo.Id.NAME,
    include = JsonTypeInfo.As.EXISTING_PROPERTY,
    property = "tip")
@JsonSubTypes({
  @JsonSubTypes.Type(value = Frame.class, name = "KASA"),
  @JsonSubTypes.Type(value = Slat.class, name = "KAYIT"),
  @JsonSubTypes.Type(value = Sash.class, name = "KANAT"),
  @JsonSubTypes.Type(value = Filling.class, name = "DOLGU")
})
public interface DrawingPart {
  /** Adds what this part and everything inside it needs. */
  void measure(Materials materials, Profile profile);
}
