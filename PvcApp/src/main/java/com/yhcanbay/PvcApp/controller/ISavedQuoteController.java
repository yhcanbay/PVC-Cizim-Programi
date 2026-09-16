package com.yhcanbay.PvcApp.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;

import com.yhcanbay.PvcApp.dto.DtoSavedQuote;

public interface ISavedQuoteController {

    ResponseEntity<DtoSavedQuote> save(
            @RequestParam("file") MultipartFile file,
            @RequestParam("jobId") Long jobId,
            @RequestParam(value = "customerId", required = false) Long customerId,
            @RequestParam(value = "quoteTitle", required = false) String quoteTitle,
            @RequestParam(value = "subtotal", required = false) BigDecimal subtotal,
            @RequestParam(value = "kdvAmount", required = false) BigDecimal kdvAmount,
            @RequestParam(value = "total", required = false) BigDecimal total,
            @RequestParam(value = "includeDrawings", required = false) Boolean includeDrawings,
            @RequestParam(value = "drawingScale", required = false) BigDecimal drawingScale,
            @RequestParam(value = "drawingsOnSeparatePage", required = false) Boolean drawingsOnSeparatePage,
            @RequestParam(value = "note", required = false) String note
    );

    ResponseEntity<List<DtoSavedQuote>> getByJobId(@PathVariable Long jobId);

    ResponseEntity<Resource> download(@PathVariable Long savedQuoteId);

    ResponseEntity<Void> delete(@PathVariable Long savedQuoteId);
}
