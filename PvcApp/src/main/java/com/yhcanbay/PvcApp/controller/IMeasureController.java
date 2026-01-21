package com.yhcanbay.PvcApp.controller;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.yhcanbay.PvcApp.dto.DtoMeasure;

public interface IMeasureController {

    @PostMapping("/save")
    DtoMeasure saveMeasure(@RequestBody DtoMeasure dtoMeasure);

    @GetMapping("/getAll")
    List<DtoMeasure> getAllMeasures();

    @GetMapping("/getByJobId/{jobId}")
    List<DtoMeasure> getMeasuresByJobId(@PathVariable(name = "jobId") Long jobId);

    @DeleteMapping("/delete/{id}")
    void deleteMeasure(@PathVariable(name = "id") Long id);

    @PutMapping("/update/{id}")
    DtoMeasure updateMeasure(@PathVariable(name = "id") Long id, @RequestBody DtoMeasure dtoMeasure);
}
