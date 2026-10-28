package com.yhcanbay.PvcApp.security;

import java.io.*;
import java.nio.file.*;
import java.security.*;
import java.util.*;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.cos.*;
import org.springframework.http.HttpStatus;

public final class PdfFiles {
  private PdfFiles() {}

  public static final long MAX_BYTES = 25L * 1024 * 1024;

  public static Path resolve(Path root, String relative) throws IOException {
    Path realRoot = root.toAbsolutePath().normalize().toRealPath();
    Path value = Path.of(relative);
    if (value.isAbsolute()) throw new IOException("Absolute document path");
    Path path = realRoot.resolve(value).normalize();
    if (!path.startsWith(realRoot)) throw new IOException("Invalid document path");
    Path part = realRoot;
    for (Path segment : realRoot.relativize(path)) {
      part = part.resolve(segment);
      if (Files.isSymbolicLink(part)) throw new IOException("Linked document path");
    }
    return path;
  }

  public static String hash(Path path) throws IOException {
    try (var in = Files.newInputStream(path)) {
      var digest = MessageDigest.getInstance("SHA-256");
      byte[] buffer = new byte[8192];
      for (int n; (n = in.read(buffer)) != -1; ) digest.update(buffer, 0, n);
      return HexFormat.of().formatHex(digest.digest());
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException(e);
    }
  }

  public static void validate(Path path) throws IOException {
    if (Files.size(path) == 0 || Files.size(path) > MAX_BYTES)
      throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "FILE_TOO_LARGE");
    try (var in = Files.newInputStream(path)) {
      if (!Arrays.equals(
          in.readNBytes(5), "%PDF-".getBytes(java.nio.charset.StandardCharsets.US_ASCII)))
        throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "INVALID_PDF");
    }
    try (var doc = Loader.loadPDF(path.toFile())) {
      if (doc.isEncrypted() || doc.getNumberOfPages() < 1 || doc.getNumberOfPages() > 500)
        throw ApiException.invalid();
      var seen = Collections.newSetFromMap(new IdentityHashMap<COSBase, Boolean>());
      inspect(doc.getDocumentCatalog().getCOSObject(), seen, 0);
      // Include unreferenced objects: unsafe payloads must not hide outside the page tree.
      for (var key : doc.getDocument().getXrefTable().keySet())
        inspect(doc.getDocument().getObjectFromPool(key), seen, 0);
    } catch (ApiException e) {
      throw e;
    } catch (IOException | RuntimeException e) {
      throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "INVALID_PDF");
    }
  }

  private static void inspect(COSBase value, Set<COSBase> seen, int depth) throws IOException {
    if (value == null || !seen.add(value)) return;
    if (depth > 64 || seen.size() > 50000) throw ApiException.invalid();
    if (value instanceof COSObject object) {
      inspect(object.getObject(), seen, depth + 1);
      return;
    }
    if (value instanceof COSDictionary dictionary) {
      for (String key :
          List.of("JS", "JavaScript", "AA", "EmbeddedFiles", "EF", "XFA", "RichMediaContent"))
        if (dictionary.containsKey(COSName.getPDFName(key))) throw ApiException.invalid();
      String action = dictionary.getNameAsString(COSName.S);
      if (action != null
          && Set.of(
                  "JavaScript",
                  "Launch",
                  "GoToR",
                  "GoToE",
                  "SubmitForm",
                  "ImportData",
                  "URI",
                  "Rendition",
                  "Movie",
                  "Sound",
                  "ResetForm")
              .contains(action)) throw ApiException.invalid();
      String type = dictionary.getNameAsString(COSName.TYPE);
      if ("EmbeddedFile".equals(type)
          || dictionary.containsKey(COSName.getPDFName("F")) && dictionary instanceof COSStream)
        throw ApiException.invalid();
      for (var key : dictionary.keySet()) inspect(dictionary.getItem(key), seen, depth + 1);
    } else if (value instanceof COSArray array) {
      for (int i = 0; i < array.size(); i++) inspect(array.get(i), seen, depth + 1);
    }
  }
}
