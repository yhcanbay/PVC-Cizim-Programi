package com.yhcanbay.PvcApp.controller.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.yhcanbay.PvcApp.controller.IFinanceEntryController;
import com.yhcanbay.PvcApp.dto.DtoFinanceEntry;
import com.yhcanbay.PvcApp.dto.DtoFinanceSummary;
import com.yhcanbay.PvcApp.service.IFinanceEntryService;

@RestController
@RequestMapping(path = "/finance-entry")
public class FinanceEntryControllerImpl implements IFinanceEntryController {

    @Autowired
    private IFinanceEntryService financeEntryService;

    @Override
    public DtoFinanceEntry saveFinanceEntry(DtoFinanceEntry dto) {
        return financeEntryService.saveFinanceEntry(dto);
    }

    @Override
    public DtoFinanceEntry updateFinanceEntry(Long id, DtoFinanceEntry dto) {
        return financeEntryService.updateFinanceEntry(id, dto);
    }

    @Override
    public void deleteFinanceEntry(Long id) {
        financeEntryService.deleteFinanceEntry(id);
    }

    @Override
    public List<DtoFinanceEntry> getAllFinanceEntries() {
        return financeEntryService.getAllFinanceEntries();
    }

    @Override
    public DtoFinanceSummary getYearlySummary(int year) {
        return financeEntryService.getYearlySummary(year);
    }

    @Override
    public DtoFinanceSummary getMonthlySummary(int year, int month) {
        return financeEntryService.getMonthlySummary(year, month);
    }
}
