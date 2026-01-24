package com.yhcanbay.PvcApp.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "pvc_measure")
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class PvcMeasure extends Measure {

    private int en;

    private int boy;

    @jakarta.persistence.Column(columnDefinition = "TEXT")
    private String drawingData;

    private int miktar;

    public void hesapla() {

    }
}
