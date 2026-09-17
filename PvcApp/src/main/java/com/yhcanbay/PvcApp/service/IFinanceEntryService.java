package com.yhcanbay.PvcApp.service;

import java.util.List;

import com.yhcanbay.PvcApp.dto.DtoFinanceEntry;
import com.yhcanbay.PvcApp.dto.DtoFinanceSummary;

public interface IFinanceEntryService {
    DtoFinanceEntry saveFinanceEntry(DtoFinanceEntry dto);

    DtoFinanceEntry updateFinanceEntry(Long id, DtoFinanceEntry dto);

    void deleteFinanceEntry(Long id);

    List<DtoFinanceEntry> getAllFinanceEntries();

    DtoFinanceSummary getYearlySummary(int year);

    DtoFinanceSummary getMonthlySummary(int year, int month);
}
