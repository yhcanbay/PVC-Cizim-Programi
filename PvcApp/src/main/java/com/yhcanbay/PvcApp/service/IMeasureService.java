package com.yhcanbay.PvcApp.service;

import com.yhcanbay.PvcApp.dto.DtoMeasure;
import java.util.List;

public interface IMeasureService {
    DtoMeasure saveMeasure(DtoMeasure dtoMeasure);

    List<DtoMeasure> getAllMeasures();

    List<DtoMeasure> getMeasuresByJobId(Long jobId);

    void deleteMeasure(Long id);

    DtoMeasure updateMeasure(Long id, DtoMeasure dtoMeasure);
}
