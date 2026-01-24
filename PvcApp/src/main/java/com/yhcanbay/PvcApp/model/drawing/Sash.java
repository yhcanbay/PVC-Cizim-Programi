package com.yhcanbay.PvcApp.model.drawing;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, include = JsonTypeInfo.As.EXISTING_PROPERTY, property = "kanatTipi", visible = true)
@JsonSubTypes({
        @JsonSubTypes.Type(value = WindowSash.class, name = "PENCERE"),
        @JsonSubTypes.Type(value = DoorSash.class, name = "KAPI")
})
@JsonIgnoreProperties(ignoreUnknown = true)
public abstract class Sash implements IObject { // Kanat

    @JsonProperty("tip")
    private String type;

    @JsonProperty("genislik")
    private int width;

    @JsonProperty("yukseklik")
    private int height;

    @JsonProperty("kanatTipi")
    private String sashType;

    @JsonProperty("icerik")
    private IObject contents;
}
