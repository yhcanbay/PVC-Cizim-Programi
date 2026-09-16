package com.yhcanbay.PvcApp.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import com.yhcanbay.PvcApp.dto.DtoSavedQuote;

public interface ISavedQuoteService {

    DtoSavedQuote save(
            MultipartFile file,
            Long jobId,
            Long customerId,
            String quoteTitle,
            BigDecimal subtotal,
            BigDecimal kdvAmount,
            BigDecimal total,
            Boolean includeDrawings,
            BigDecimal drawingScale,
            Boolean drawingsOnSeparatePage,
            String note
    );

    List<DtoSavedQuote> getByJobId(Long jobId);

    Resource download(Long savedQuoteId);

    void delete(Long savedQuoteId);
}
