package com.yhcanbay.PvcApp.controller.impl;

import com.yhcanbay.PvcApp.controller.IPvcMeasureController;
import com.yhcanbay.PvcApp.dto.DtoCalculatingResult;
import com.yhcanbay.PvcApp.dto.DtoJobQuote;
import com.yhcanbay.PvcApp.dto.DtoPvcMeasure;
import com.yhcanbay.PvcApp.service.IPvcMeasureService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/rest/pvc-measure")
public class PvcMeasureControllerImpl implements IPvcMeasureController {

    @Autowired
    private IPvcMeasureService pvcMeasureService;

    @Override
    public DtoPvcMeasure savePvcMeasure(DtoPvcMeasure dtoPvcMeasure) {
        return pvcMeasureService.savePvcMeasure(dtoPvcMeasure);
    }

    @Override
    public List<DtoPvcMeasure> getAllPvcMeasures() {
        return pvcMeasureService.getAllPvcMeasures();
    }

    @Override
    public List<DtoPvcMeasure> getPvcMeasuresByJobId(Long jobId) {
        return pvcMeasureService.getPvcMeasuresByJobId(jobId);
    }

    @Override
    public void deletePvcMeasure(Long id) {
        pvcMeasureService.deletePvcMeasure(id);
    }

    @Override
    public DtoPvcMeasure updatePvcMeasure(Long id, DtoPvcMeasure dtoPvcMeasure) {
        return pvcMeasureService.updatePvcMeasure(id, dtoPvcMeasure);
    }

    @Override
    public DtoCalculatingResult calculateMeasure(Long id) {
        return pvcMeasureService.calculatePvcMeasure(id);
    }

    @Override
    public DtoJobQuote calculateJobQuote(Long jobId) {
        return pvcMeasureService.calculateJobQuote(jobId);
    }
}
