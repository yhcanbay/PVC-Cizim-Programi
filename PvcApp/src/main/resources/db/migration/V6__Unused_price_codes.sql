-- No calculation has ever produced these codes: profiles are priced per series and colour
-- (WIN60_BEYAZ, ...). Showing them on the price list let firms edit prices that had no effect.
DELETE FROM price_list WHERE value IN ('WIN60','WIN70','SURME','DOGRAMA_PROFILI');
