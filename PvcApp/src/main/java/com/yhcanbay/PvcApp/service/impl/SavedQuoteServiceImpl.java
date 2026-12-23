package com.yhcanbay.PvcApp.service.impl;

import com.yhcanbay.PvcApp.dto.DtoSavedQuote;
import com.yhcanbay.PvcApp.entity.SavedQuote;
import com.yhcanbay.PvcApp.repository.SavedQuoteRepository;
import com.yhcanbay.PvcApp.security.*;
import com.yhcanbay.PvcApp.service.ISavedQuoteService;
import java.io.*;
import java.math.*;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.*;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
@Transactional
public class SavedQuoteServiceImpl implements ISavedQuoteService {
  /** Keep in step with KDV_RATES in the frontend's utils/money.ts. */
  private static final List<BigDecimal> VAT_RATES =
      List.of(
          BigDecimal.ZERO, new BigDecimal("0.01"), new BigDecimal("0.10"), new BigDecimal("0.20"));

  private final SavedQuoteRepository repository;
  private final Ownership ownership;
  private final CurrentUser current;

  @Value("${app.saved-quotes-dir}")
  private String directory;

  private Path root() throws IOException {
    Path root = Path.of(directory).toAbsolutePath().normalize();
    Files.createDirectories(root);
    return root.toRealPath();
  }

  @Override
  public DtoSavedQuote save(
      MultipartFile file,
      Long jobId,
      Long customerId,
      String title,
      BigDecimal subtotal,
      BigDecimal tax,
      BigDecimal total,
      Boolean drawings,
      BigDecimal scale,
      Boolean separate,
      String note) {
    var job = ownership.job(jobId);
    if (customerId != null && !customerId.equals(job.getCustomer().getCustomerId()))
      throw ApiException.missing();
    InputChecks.text(title, 200, false);
    InputChecks.text(note, 2000, false);
    InputChecks.money(subtotal);
    InputChecks.money(tax);
    InputChecks.money(total);
    if (subtotal.add(tax).subtract(total).abs().compareTo(new BigDecimal("0.01")) > 0)
      throw ApiException.invalid();
    if (VAT_RATES.stream()
        .noneMatch(
            rate ->
                tax.subtract(subtotal.multiply(rate)).abs().compareTo(new BigDecimal("0.01")) <= 0))
      throw ApiException.invalid();
    if (scale != null && (scale.signum() <= 0 || scale.compareTo(BigDecimal.TEN) > 0))
      throw ApiException.invalid();
    if (file == null || file.isEmpty()) throw ApiException.invalid();
    if (file.getSize() > PdfFiles.MAX_BYTES)
      throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "FILE_TOO_LARGE");
    if (!"application/pdf".equals(file.getContentType())
        || file.getOriginalFilename() == null
        || !file.getOriginalFilename().toLowerCase(Locale.ROOT).endsWith(".pdf"))
      throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "INVALID_PDF");
    Path temp = null, target = null;
    try {
      Path root = root();
      temp = Files.createTempFile(root, "upload-", ".tmp");
      try (var in = file.getInputStream();
          var out = Files.newOutputStream(temp)) {
        byte[] buffer = new byte[8192];
        long size = 0;
        for (int n; (n = in.read(buffer)) != -1; ) {
          size += n;
          if (size > PdfFiles.MAX_BYTES)
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "FILE_TOO_LARGE");
          out.write(buffer, 0, n);
        }
      }
      PdfFiles.validate(temp);
      String name = UUID.randomUUID() + ".pdf",
          relative = "company-" + current.id() + "/job-" + jobId + "/" + name;
      target = PdfFiles.resolve(root, relative);
      Files.createDirectories(target.getParent());
      target = PdfFiles.resolve(root, relative);
      Files.move(temp, target, StandardCopyOption.ATOMIC_MOVE);
      temp = null;
      final Path stored = target;
      TransactionSynchronizationManager.registerSynchronization(
          new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
              if (status != STATUS_COMMITTED) removeFile(stored);
            }
          });
      var quote =
          SavedQuote.builder()
              .jobId(jobId)
              .customerId(job.getCustomer().getCustomerId())
              .fileName(name)
              .filePath(relative)
              .fileSha256(PdfFiles.hash(target))
              .createdAt(LocalDateTime.now())
              .quoteTitle(title)
              .subtotal(subtotal)
              .kdvAmount(tax)
              .total(total)
              .includeDrawings(drawings)
              .drawingScale(scale)
              .drawingsOnSeparatePage(separate)
              .note(note)
              .build();
      return dto(repository.saveAndFlush(quote));
    } catch (IOException e) {
      throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "DOCUMENT_STORAGE_ERROR");
    } finally {
      if (temp != null) removeFile(temp);
    }
  }

  @Override
  public List<DtoSavedQuote> getByJobId(Long jobId) {
    ownership.job(jobId);
    return repository.findByJobIdOrderByCreatedAtDesc(jobId).stream().map(this::dto).toList();
  }

  private SavedQuote owned(Long id) {
    var q = repository.findOwned(id, current.id()).orElseThrow(ApiException::missing);
    return q;
  }

  @Override
  public Resource download(Long id) {
    var q = owned(id);
    try {
      var file = PdfFiles.resolve(root(), q.getFilePath());
      if (!Files.isRegularFile(file, LinkOption.NOFOLLOW_LINKS)) throw ApiException.missing();
      if (!PdfFiles.hash(file).equals(q.getFileSha256()))
        throw new ApiException(HttpStatus.CONFLICT, "DOCUMENT_INTEGRITY_ERROR");
      return new FileSystemResource(file);
    } catch (IOException e) {
      throw ApiException.missing();
    }
  }

  @Override
  public void delete(Long id) {
    remove(owned(id));
  }

  public void deleteForJob(Long id) {
    ownership.job(id);
    for (var q : repository.findByJobIdOrderByCreatedAtDesc(id)) remove(q);
  }

  public void deleteForCustomer(Long id) {
    ownership.customer(id);
    for (var q : repository.findByCustomerId(id)) remove(q);
  }

  private void remove(SavedQuote q) {
    try {
      Path path = PdfFiles.resolve(root(), q.getFilePath());
      repository.delete(q);
      TransactionSynchronizationManager.registerSynchronization(
          new TransactionSynchronization() {
            @Override
            public void afterCommit() {
              removeFile(path);
            }
          });
    } catch (IOException e) {
      throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "DOCUMENT_STORAGE_ERROR");
    }
  }

  private void removeFile(Path p) {
    try {
      Files.deleteIfExists(p);
    } catch (IOException e) {
      LoggerFactory.getLogger(SavedQuoteServiceImpl.class).warn("event=document_cleanup_failed");
    }
  }

  private DtoSavedQuote dto(SavedQuote q) {
    return DtoSavedQuote.builder()
        .savedQuoteId(q.getSavedQuoteId())
        .jobId(q.getJobId())
        .fileName(q.getFileName())
        .createdAt(q.getCreatedAt())
        .quoteTitle(q.getQuoteTitle())
        .subtotal(q.getSubtotal())
        .kdvAmount(q.getKdvAmount())
        .total(q.getTotal())
        .includeDrawings(q.getIncludeDrawings())
        .drawingScale(q.getDrawingScale())
        .drawingsOnSeparatePage(q.getDrawingsOnSeparatePage())
        .note(q.getNote())
        .build();
  }
}
