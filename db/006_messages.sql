CREATE TABLE messages(
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    report_id INT NOT NULL REFERENCES reports(id),
    sender_id INT NOT NULL REFERENCES users(id),
    body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX messages_report_idx ON messages (report_id, id);

GRANT SELECT, INSERT ON messages TO cityfix_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO cityfix_app;