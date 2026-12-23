-- Door sash profiles are priced per colour. Every colour starts from the firm's existing price,
-- so quotes do not change until the firm enters its own colour prices.
UPDATE price_list SET value='KAPI_PROFILI_BEYAZ' WHERE value='KAPI_PROFILI';
INSERT INTO price_list(value,price,unit,company_user_id)
SELECT colour.value,white.price,white.unit,white.company_user_id
FROM price_list white CROSS JOIN (VALUES('KAPI_PROFILI_KAHVERENGI'),('KAPI_PROFILI_ANTRASIT')) AS colour(value)
WHERE white.value='KAPI_PROFILI_BEYAZ'
ON CONFLICT(company_user_id,value) DO NOTHING;
