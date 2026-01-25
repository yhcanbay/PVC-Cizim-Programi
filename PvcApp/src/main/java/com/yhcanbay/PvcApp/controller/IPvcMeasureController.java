package com.yhcanbay.PvcApp.controller;

import com.yhcanbay.PvcApp.dto.DtoCalculatingResult;
import com.yhcanbay.PvcApp.dto.DtoJobQuote;
import com.yhcanbay.PvcApp.dto.DtoPvcMeasure;

import org.springframework.web.bind.annotation.*;

import java.util.List;

public interface IPvcMeasureController {

    @PostMapping("/save")
    DtoPvcMeasure savePvcMeasure(@RequestBody DtoPvcMeasure dtoPvcMeasure);

    @GetMapping("/getAll")
    List<DtoPvcMeasure> getAllPvcMeasures();

    @GetMapping("/getByJobId/{jobId}")
    List<DtoPvcMeasure> getPvcMeasuresByJobId(@PathVariable(name = "jobId") Long jobId);

    @DeleteMapping("/delete/{id}")
    void deletePvcMeasure(@PathVariable(name = "id") Long id);

    @PutMapping("/update/{id}")
    DtoPvcMeasure updatePvcMeasure(@PathVariable(name = "id") Long id, @RequestBody DtoPvcMeasure dtoPvcMeasure);

    @GetMapping("/calculate/{id}")
    DtoCalculatingResult calculateMeasure(@PathVariable(name = "id") Long id);

    @GetMapping("/calculate-job/{jobId}")
    DtoJobQuote calculateJobQuote(@PathVariable(name = "jobId") Long jobId);
}
