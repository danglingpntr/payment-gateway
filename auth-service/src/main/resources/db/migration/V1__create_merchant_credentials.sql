CREATE TABLE IF NOT EXISTS merchant_credentials (
    id BIGSERIAL PRIMARY KEY,
    merchant_id VARCHAR(255) NOT NULL UNIQUE,
    api_key VARCHAR(255) NOT NULL
);

INSERT INTO merchant_credentials (merchant_id, api_key)
VALUES ('merchant_demo', 'secret_demo')
ON CONFLICT (merchant_id) DO NOTHING;

