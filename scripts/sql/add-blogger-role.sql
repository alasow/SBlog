-- Run against the intended database after taking a backup.
INSERT INTO roles (name)
SELECT 'blogger'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'blogger');
