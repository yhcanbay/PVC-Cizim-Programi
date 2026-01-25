package com.yhcanbay.PvcApp.service;

import com.yhcanbay.PvcApp.dto.DtoPvcMeasure;
import com.yhcanbay.PvcApp.model.drawing.Frame;

import java.util.List;

public interface IPvcMeasureService {
    DtoPvcMeasure savePvcMeasure(DtoPvcMeasure dtoPvcMeasure);

    List<DtoPvcMeasure> getAllPvcMeasures();

    List<DtoPvcMeasure> getPvcMeasuresByJobId(Long jobId);

    void deletePvcMeasure(Long id);

    DtoPvcMeasure updatePvcMeasure(Long id, DtoPvcMeasure dtoPvcMeasure);

    Frame calculatePvcMeasure(Long id);
}
