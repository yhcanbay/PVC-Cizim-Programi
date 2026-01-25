package com.yhcanbay.PvcApp.model.drawing;

import org.springframework.stereotype.Component;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.yhcanbay.PvcApp.dto.DtoCalculatingResult;

@Component
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, include = JsonTypeInfo.As.EXISTING_PROPERTY, property = "tip", visible = true)
@JsonSubTypes({
        @JsonSubTypes.Type(value = Frame.class, name = "KASA"),
        @JsonSubTypes.Type(value = Slat.class, name = "KAYIT"),
        @JsonSubTypes.Type(value = Sash.class, name = "KANAT"),
        @JsonSubTypes.Type(value = Filling.class, name = "DOLGU")
})
public interface IObject {

    DtoCalculatingResult hesapla(DtoCalculatingResult dtoCalculatingResult);

}
