BEGIN;

ALTER TABLE reports DROP CONSTRAINT reports_status_check;
ALTER TABLE reports ADD CONSTRAINT reports_status_check
    CHECK (status IN ('submitted','assigned','accepted','in_progress','resolved','rejected'));

ALTER TABLE report_history DROP CONSTRAINT report_history_old_status_check;
ALTER TABLE report_history ADD CONSTRAINT report_history_old_status_check
    CHECK (old_status IN ('submitted','assigned','accepted','in_progress','resolved','rejected'));

ALTER TABLE report_history DROP CONSTRAINT report_history_new_status_check;
ALTER TABLE report_history ADD CONSTRAINT report_history_new_status_check
    CHECK (new_status IN ('submitted','assigned','accepted','in_progress','resolved','rejected'));

COMMIT;