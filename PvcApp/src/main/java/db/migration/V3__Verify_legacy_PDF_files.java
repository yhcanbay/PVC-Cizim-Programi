package db.migration;

import com.yhcanbay.PvcApp.security.PdfFiles;
import java.nio.file.*;
import java.sql.*;
import org.flywaydb.core.api.migration.*;

public class V3__Verify_legacy_PDF_files extends BaseJavaMigration {
  @Override
  public void migrate(Context context) throws Exception {
    verify(context.getConnection(), true);
  }

  public static void verify(Connection connection, boolean updatePaths) throws Exception {
    try (var query = connection.createStatement();
        var rows =
            query.executeQuery(
                "select saved_quote_id,job_id,file_name,file_path from saved_quote")) {
      while (rows.next()) {
        String configured = System.getenv("SAVED_QUOTES_DIR");
        if (configured == null)
          throw new IllegalStateException("SAVED_QUOTES_DIR required for legacy documents");
        Path root = Path.of(configured).toRealPath();
        String legacy = System.getenv("LEGACY_SAVED_QUOTES_DIR");
        Path legacyRoot = legacy == null ? root : Path.of(legacy).toRealPath();
        String name = rows.getString(3);
        if (!Path.of(name).getFileName().toString().equals(name) || name.contains("\\"))
          throw new IllegalStateException("Invalid legacy filename");
        Path old = Path.of(rows.getString(4)).toAbsolutePath().normalize();
        if (!old.startsWith(legacyRoot))
          throw new IllegalStateException("Legacy document is outside approved root");
        PdfFiles.resolve(legacyRoot, legacyRoot.relativize(old).toString());
        String relative = "job-" + rows.getLong(2) + "/" + name;
        Path copy = PdfFiles.resolve(root, relative);
        PdfFiles.validate(copy);
        String hash = PdfFiles.hash(copy);
        if (!hash.equals(PdfFiles.hash(old)))
          throw new IllegalStateException("Legacy document checksum mismatch");
        if (updatePaths)
          try (var update =
              connection.prepareStatement(
                  "update saved_quote set file_path=?,file_sha256=? where saved_quote_id=?")) {
            update.setString(1, relative);
            update.setString(2, hash);
            update.setLong(3, rows.getLong(1));
            update.executeUpdate();
          }
      }
    }
  }
}
