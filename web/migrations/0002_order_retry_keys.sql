-- A key is scoped to the session owner. Existing orders keep NULL keys.
ALTER TABLE orders ADD COLUMN request_key TEXT;
ALTER TABLE orders ADD COLUMN request_payload TEXT;
CREATE UNIQUE INDEX idx_orders_user_request_key ON orders(user_id, request_key);
