ALTER TABLE price_list ADD CONSTRAINT price_nonnegative_finite CHECK(price >= 0 AND price NOT IN ('NaN'::real,'Infinity'::real,'-Infinity'::real));
ALTER TABLE measure ADD CONSTRAINT measure_quantity_bounds CHECK(quantity BETWEEN 1 AND 1000);
ALTER TABLE pvc_measure ADD CONSTRAINT pvc_dimension_bounds CHECK(en BETWEEN 100 AND 5000 AND boy BETWEEN 100 AND 5000);
ALTER TABLE finance_entry ADD CONSTRAINT finance_amount_nonnegative CHECK(amount >= 0);
ALTER TABLE saved_quote ALTER COLUMN file_sha256 SET NOT NULL;
ALTER TABLE saved_quote ADD CONSTRAINT quote_amounts_nonnegative CHECK(subtotal >= 0 AND kdv_amount >= 0 AND total >= 0);
CREATE INDEX auth_session_expiry_idx ON auth_session(expires_at);
