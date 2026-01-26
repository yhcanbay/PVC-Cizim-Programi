-- Renk Bazlı Fiyatlandırma - Database Migration
-- WIN60, WIN70, SURME profilleri için renk bazlı fiyat kayıtları
-- Renkler: BEYAZ, KAHVERENGI, ANTRASIT

-- WIN60 Profil - Renk Bazlı Fiyatlar
INSERT INTO price_list (value, price, unit, company_user_id) VALUES
('WIN60_BEYAZ', 234.00, 'mtul', 1),
('WIN60_KAHVERENGI', 250.00, 'mtul', 1),
('WIN60_ANTRASIT', 260.00, 'mtul', 1);

-- WIN70 Profil - Renk Bazlı Fiyatlar
INSERT INTO price_list (value, price, unit, company_user_id) VALUES
('WIN70_BEYAZ', 244.00, 'mtul', 1),
('WIN70_KAHVERENGI', 260.00, 'mtul', 1),
('WIN70_ANTRASIT', 270.00, 'mtul', 1);

-- SURME (Sliding) Profil - Renk Bazlı Fiyatlar
INSERT INTO price_list (value, price, unit, company_user_id) VALUES
('SURME_BEYAZ', 234.00, 'mtul', 1),
('SURME_KAHVERENGI', 250.00, 'mtul', 1),
('SURME_ANTRASIT', 260.00, 'mtul', 1);

-- Opsiyonel: Eski renksiz kayıtları silme
-- Dikkat: Sadece yeni renk bazlı fiyatlar kullanılacaksa çalıştırın
-- DELETE FROM price_list WHERE value IN ('WIN60', 'WIN70', 'SURME');

-- Test sorgusu: Yeni renk bazlı fiyatları göster
-- SELECT value, price, unit FROM price_list 
-- WHERE value LIKE '%_BEYAZ' OR value LIKE '%_KAHVERENGI' OR value LIKE '%_ANTRASIT'
-- ORDER BY value;
