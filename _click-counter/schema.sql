CREATE TABLE IF NOT EXISTS daily_download_clicks (
  date_utc TEXT PRIMARY KEY NOT NULL,
  download_button INTEGER NOT NULL DEFAULT 0,
  footer_link INTEGER NOT NULL DEFAULT 0,
  total INTEGER GENERATED ALWAYS AS (download_button + footer_link) VIRTUAL
);
