
ALTER TABLE refresh_tokens
    ALTER COLUMN expires_at
        TYPE TIMESTAMP WITH TIME ZONE
        USING expires_at AT TIME ZONE 'UTC',

    ALTER COLUMN created_at
        TYPE TIMESTAMP WITH TIME ZONE
        USING created_at AT TIME ZONE 'UTC',

    ALTER COLUMN revoked_at
        TYPE TIMESTAMP WITH TIME ZONE
        USING revoked_at AT TIME ZONE 'UTC';
