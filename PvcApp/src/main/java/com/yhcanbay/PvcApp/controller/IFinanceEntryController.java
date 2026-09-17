package com.yhcanbay.PvcApp.controller;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.yhcanbay.PvcApp.dto.DtoFinanceEntry;
import com.yhcanbay.PvcApp.dto.DtoFinanceSummary;

public interface IFinanceEntryController {

    @PostMapping("/save")
    DtoFinanceEntry saveFinanceEntry(@RequestBody DtoFinanceEntry dto);

    @PutMapping("/update/{id}")
    DtoFinanceEntry updateFinanceEntry(@PathVariable(name = "id") Long id, @RequestBody DtoFinanceEntry dto);

    @DeleteMapping("/delete/{id}")
    void deleteFinanceEntry(@PathVariable(name = "id") Long id);

    @GetMapping("/getAll")
    List<DtoFinanceEntry> getAllFinanceEntries();

    @GetMapping("/report/year/{year}")
    DtoFinanceSummary getYearlySummary(@PathVariable(name = "year") int year);

    @GetMapping("/report/month/{year}/{month}")
    DtoFinanceSummary getMonthlySummary(
            @PathVariable(name = "year") int year,
            @PathVariable(name = "month") int month);
}
