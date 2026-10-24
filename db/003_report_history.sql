CREATE TABLE report_history(
    id  INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    report_id INT NOT NULL REFERENCES reports(id),
    changed_by INT NOT NULL REFERENCES users(id),
    event_type TEXT NOT NULL CHECK (event_type IN ('created','status_changed','assigned')),
    old_status TEXT CHECK (old_status IN ('submitted','accepted','in_progress','resolved','rejected')),
    new_status TEXT CHECK (new_status IN ('submitted','accepted','in_progress','resolved','rejected')),
    assigned_to INT REFERENCES users(id),
    note TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX report_history_report_id_idx ON report_history (report_id);