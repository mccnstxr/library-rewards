CREATE DATABASE IF NOT EXISTS library;
USE library;

CREATE TABLE IF NOT EXISTS user_scores (
  user           VARCHAR(30) PRIMARY KEY,
  points         INT NOT NULL DEFAULT 0,
  in_library     TINYINT(1) NOT NULL DEFAULT 0,
  entered_at     TIMESTAMP NULL DEFAULT NULL,
  left_at        TIMESTAMP NULL DEFAULT NULL,
  datetime_stamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                 ON UPDATE CURRENT_TIMESTAMP
);

-- 4 students so Gold / Silver / Bronze can be shown
-- C server (TCP) owns adam and syafi; Python server (UDP) owns adila and faiq
INSERT INTO user_scores (user, points) VALUES
  ('syafi', 20),
  ('faiq',  10),
  ('adam',   0),
  ('adila',  0);
