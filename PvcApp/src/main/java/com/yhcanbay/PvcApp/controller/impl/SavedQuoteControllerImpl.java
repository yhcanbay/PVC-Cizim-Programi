package com.yhcanbay.PvcApp.controller.impl;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.yhcanbay.PvcApp.controller.ISavedQuoteController;
import com.yhcanbay.PvcApp.dto.DtoSavedQuote;
import com.yhcanbay.PvcApp.service.ISavedQuoteService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/saved-quote")
@RequiredArgsConstructor
public class SavedQuoteControllerImpl implements ISavedQuoteController {

    private final ISavedQuoteService savedQuoteService;

    @Override
    @PostMapping(value = "/save", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DtoSavedQuote> save(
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
            @RequestParam(value = "note", required = false) String note) {

        DtoSavedQuote savedQuote = savedQuoteService.save(file, jobId, customerId, quoteTitle, subtotal, kdvAmount, total, includeDrawings, drawingScale, drawingsOnSeparatePage, note);
        return ResponseEntity.ok(savedQuote);
    }

    @Override
    @GetMapping("/getByJobId/{jobId}")
    public ResponseEntity<List<DtoSavedQuote>> getByJobId(@PathVariable Long jobId) {
        return ResponseEntity.ok(savedQuoteService.getByJobId(jobId));
    }

    @Override
    @GetMapping(value = "/download/{savedQuoteId}", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<Resource> download(@PathVariable Long savedQuoteId) {
        Resource resource = savedQuoteService.download(savedQuoteId);
        ResponseEntity.BodyBuilder responseBuilder = ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"");

        long contentLength = getContentLength(resource);
        if (contentLength >= 0) {
            responseBuilder.contentLength(contentLength);
        }

        return responseBuilder.body(resource);
    }

    private long getContentLength(Resource resource) {
        try {
            return resource.contentLength();
        } catch (Exception e) {
            return -1;
        }
    }

    @Override
    @DeleteMapping("/delete/{savedQuoteId}")
    public ResponseEntity<Void> delete(@PathVariable Long savedQuoteId) {
        savedQuoteService.delete(savedQuoteId);
        return ResponseEntity.ok().build();
    }
}
