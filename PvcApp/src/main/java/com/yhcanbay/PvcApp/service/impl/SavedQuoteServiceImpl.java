package com.yhcanbay.PvcApp.service.impl;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.yhcanbay.PvcApp.dto.DtoSavedQuote;
import com.yhcanbay.PvcApp.entity.SavedQuote;
import com.yhcanbay.PvcApp.repository.SavedQuoteRepository;
import com.yhcanbay.PvcApp.service.ISavedQuoteService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class SavedQuoteServiceImpl implements ISavedQuoteService {

    private final SavedQuoteRepository savedQuoteRepository;

    @Value("${app.saved-quotes-dir:pvc-app-data/saved-quotes}")
    private String savedQuotesDir;

    @Override
    public DtoSavedQuote save(MultipartFile file, Long jobId, Long customerId, String quoteTitle,
            BigDecimal subtotal, BigDecimal kdvAmount, BigDecimal total, Boolean includeDrawings,
            BigDecimal drawingScale, Boolean drawingsOnSeparatePage, String note) {
        
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File is required");
        }
        
        if (!"application/pdf".equals(file.getContentType()) && 
            (file.getOriginalFilename() == null || !file.getOriginalFilename().toLowerCase().endsWith(".pdf"))) {
            throw new IllegalArgumentException("Sadece PDF dosyaları kabul edilmektedir.");
        }

        try {
            String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss"));
            String uuid = UUID.randomUUID().toString().substring(0, 8);
            String safeFileName = String.format("teklif-job-%d-%s-%s.pdf", jobId, timestamp, uuid);

            Path jobDir = Paths.get(savedQuotesDir, "job-" + jobId).normalize().toAbsolutePath();
            
            if (!Files.exists(jobDir)) {
                Files.createDirectories(jobDir);
            }
            
            Path filePath = jobDir.resolve(safeFileName);
            
            if (!filePath.getParent().equals(jobDir)) {
                throw new SecurityException("Path traversal attempt detected!");
            }

            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            SavedQuote savedQuote = SavedQuote.builder()
                    .jobId(jobId)
                    .customerId(customerId)
                    .fileName(safeFileName)
                    .filePath(filePath.toString())
                    .createdAt(LocalDateTime.now())
                    .quoteTitle(quoteTitle)
                    .subtotal(subtotal)
                    .kdvAmount(kdvAmount)
                    .total(total)
                    .includeDrawings(includeDrawings)
                    .drawingScale(drawingScale)
                    .drawingsOnSeparatePage(drawingsOnSeparatePage)
                    .note(note)
                    .build();

            SavedQuote saved = savedQuoteRepository.save(savedQuote);
            
            return mapToDto(saved);
        } catch (IOException e) {
            log.error("Failed to save quote file", e);
            throw new RuntimeException("Dosya kaydedilirken hata oluştu: " + e.getMessage(), e);
        }
    }

    @Override
    public List<DtoSavedQuote> getByJobId(Long jobId) {
        return savedQuoteRepository.findByJobIdOrderByCreatedAtDesc(jobId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public Resource download(Long savedQuoteId) {
        SavedQuote savedQuote = savedQuoteRepository.findById(savedQuoteId)
                .orElseThrow(() -> new IllegalArgumentException("Saved quote not found"));
                
        try {
            Path filePath = Paths.get(savedQuote.getFilePath()).normalize();
            Resource resource = new UrlResource(filePath.toUri());
            
            if (resource.exists() && resource.isReadable()) {
                return resource;
            } else {
                throw new RuntimeException("Dosya bulunamadı veya okunamıyor: " + savedQuote.getFileName());
            }
        } catch (Exception e) {
            log.error("Failed to read file", e);
            throw new RuntimeException("Dosya okunamadı: " + e.getMessage(), e);
        }
    }

    @Override
    public void delete(Long savedQuoteId) {
        SavedQuote savedQuote = savedQuoteRepository.findById(savedQuoteId)
                .orElseThrow(() -> new IllegalArgumentException("Saved quote not found"));
                
        try {
            Path filePath = Paths.get(savedQuote.getFilePath()).normalize();
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            log.error("Fiziksel dosya silinemedi: " + savedQuote.getFilePath(), e);
            // We can still continue deleting from DB even if file delete fails (or log a warning)
        }
        
        savedQuoteRepository.delete(savedQuote);
    }
    
    private DtoSavedQuote mapToDto(SavedQuote savedQuote) {
        return DtoSavedQuote.builder()
                .savedQuoteId(savedQuote.getSavedQuoteId())
                .jobId(savedQuote.getJobId())
                .fileName(savedQuote.getFileName())
                .createdAt(savedQuote.getCreatedAt())
                .quoteTitle(savedQuote.getQuoteTitle())
                .subtotal(savedQuote.getSubtotal())
                .kdvAmount(savedQuote.getKdvAmount())
                .total(savedQuote.getTotal())
                .includeDrawings(savedQuote.getIncludeDrawings())
                .drawingScale(savedQuote.getDrawingScale())
                .drawingsOnSeparatePage(savedQuote.getDrawingsOnSeparatePage())
                .note(savedQuote.getNote())
                .build();
    }
}
