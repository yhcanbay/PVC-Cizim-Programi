package com.yhcanbay.PvcApp.controller.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.yhcanbay.PvcApp.controller.IMeasureController;
import com.yhcanbay.PvcApp.dto.DtoMeasure;
import com.yhcanbay.PvcApp.service.IMeasureService;

@RestController
@RequestMapping(path = "/measure")
public class MeasureControllerImpl implements IMeasureController {

    @Autowired
    private IMeasureService measureService;

    @Override
    public DtoMeasure saveMeasure(DtoMeasure dtoMeasure) {
        return measureService.saveMeasure(dtoMeasure);
    }

    @Override
    public List<DtoMeasure> getAllMeasures() {
        return measureService.getAllMeasures();
    }

    @Override
    public List<DtoMeasure> getMeasuresByJobId(Long jobId) {
        return measureService.getMeasuresByJobId(jobId);
    }

    @Override
    public void deleteMeasure(Long id) {
        measureService.deleteMeasure(id);
    }

    @Override
    public DtoMeasure updateMeasure(Long id, DtoMeasure dtoMeasure) {
        return measureService.updateMeasure(id, dtoMeasure);
    }
}
