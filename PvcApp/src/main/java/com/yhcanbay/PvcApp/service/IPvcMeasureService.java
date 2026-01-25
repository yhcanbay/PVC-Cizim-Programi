package com.yhcanbay.PvcApp.service;

import com.yhcanbay.PvcApp.dto.DtoCalculatingResult;
import com.yhcanbay.PvcApp.dto.DtoJobQuote;
import com.yhcanbay.PvcApp.dto.DtoPvcMeasure;

import java.util.List;

public interface IPvcMeasureService {
    DtoPvcMeasure savePvcMeasure(DtoPvcMeasure dtoPvcMeasure);

    List<DtoPvcMeasure> getAllPvcMeasures();

    List<DtoPvcMeasure> getPvcMeasuresByJobId(Long jobId);

    void deletePvcMeasure(Long id);

    DtoPvcMeasure updatePvcMeasure(Long id, DtoPvcMeasure dtoPvcMeasure);

    DtoCalculatingResult calculatePvcMeasure(Long id);

    DtoJobQuote calculateJobQuote(Long jobId);
}
