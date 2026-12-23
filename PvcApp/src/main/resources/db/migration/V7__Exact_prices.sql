-- Prices move from floating point to exact amounts. Going through text keeps the price as it was
-- typed (12345.67); a direct cast from real would keep only six digits.
ALTER TABLE price_list DROP CONSTRAINT price_nonnegative_finite;
ALTER TABLE price_list
  ALTER COLUMN price TYPE numeric(15,2) USING round(price::text::numeric, 2);
ALTER TABLE price_list ADD CONSTRAINT price_nonnegative_finite CHECK (price >= 0 AND price <> 'NaN');
