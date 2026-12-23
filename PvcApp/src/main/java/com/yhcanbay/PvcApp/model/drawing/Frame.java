package com.yhcanbay.PvcApp.model.drawing;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yhcanbay.PvcApp.model.Materials;

/** The root of every drawing. */
@JsonIgnoreProperties(ignoreUnknown = true)
public record Frame(
    @JsonProperty("genislik") int width,
    @JsonProperty("yukseklik") int height,
    @JsonProperty("profilSerisi") String series,
    @JsonProperty("profilRengi") String colour,
    @JsonProperty("icerik") DrawingPart content)
    implements DrawingPart {

  // A window sash may carry a leftover door type, and the other way round.
  private static final ObjectMapper MAPPER =
      new ObjectMapper().enable(DeserializationFeature.READ_UNKNOWN_ENUM_VALUES_AS_NULL);

  /** Measures a drawing that DrawingValidator has accepted. */
  public static Materials measure(String drawing) throws JsonProcessingException {
    var frame = MAPPER.readValue(drawing, Frame.class);
    var materials = new Materials();
    frame.measure(materials, new Profile(frame.series, frame.colour));
    return materials;
  }

  @Override
  public void measure(Materials materials, Profile profile) {
    materials.addPerimeter(profile.frame(), width, height);
    content.measure(materials, profile);
  }
}
