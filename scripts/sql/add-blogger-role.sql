-- Imported databases may have a role ID sequence behind the existing IDs.
BEGIN;
LOCK TABLE public.roles IN SHARE ROW EXCLUSIVE MODE;

DO $$
DECLARE
  role_sequence regclass;
  sequence_last bigint;
  max_role_id bigint;
BEGIN
  role_sequence := pg_get_serial_sequence('public.roles', 'id')::regclass;
  IF role_sequence IS NULL THEN
    RAISE EXCEPTION 'No sequence associated with public.roles.id';
  END IF;

  EXECUTE format('SELECT last_value FROM %s', role_sequence) INTO sequence_last;
  SELECT max(id) INTO max_role_id FROM public.roles;
  IF max_role_id IS NOT NULL AND max_role_id >= sequence_last THEN
    PERFORM setval(role_sequence, max_role_id, true);
  END IF;
END
$$;

INSERT INTO roles (name)
SELECT 'blogger'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'blogger');
COMMIT;
