DROP FUNCTION IF EXISTS public.has_transaction_pin();
DROP FUNCTION IF EXISTS public.verify_transaction_pin(text);
DROP FUNCTION IF EXISTS public.set_transaction_pin(text, text);

CREATE POLICY "PIN hashes are inaccessible to application users"
  ON public.transaction_pins
  FOR ALL TO authenticated
  USING (false)
  WITH CHECK (false);

CREATE OR REPLACE FUNCTION public.has_transaction_pin(p_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, extensions
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.transaction_pins
    WHERE user_id = p_user_id
  );
$$;

CREATE OR REPLACE FUNCTION public.verify_transaction_pin(p_user_id uuid, pin_input text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  pin_row public.transaction_pins%ROWTYPE;
  next_attempts integer;
BEGIN
  IF p_user_id IS NULL OR pin_input IS NULL OR pin_input !~ '^[0-9]{4}$' THEN
    RETURN false;
  END IF;

  SELECT * INTO pin_row
  FROM public.transaction_pins
  WHERE user_id = p_user_id
  FOR UPDATE;

  IF NOT FOUND OR (pin_row.locked_until IS NOT NULL AND pin_row.locked_until > now()) THEN
    RETURN false;
  END IF;

  IF extensions.crypt(pin_input, pin_row.pin_hash) = pin_row.pin_hash THEN
    UPDATE public.transaction_pins
    SET failed_attempts = 0, locked_until = NULL
    WHERE user_id = p_user_id;
    RETURN true;
  END IF;

  next_attempts := CASE
    WHEN pin_row.locked_until IS NOT NULL AND pin_row.locked_until <= now() THEN 1
    ELSE pin_row.failed_attempts + 1
  END;

  UPDATE public.transaction_pins
  SET failed_attempts = next_attempts,
      locked_until = CASE WHEN next_attempts >= 5 THEN now() + interval '15 minutes' ELSE NULL END
  WHERE user_id = p_user_id;

  RETURN false;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_transaction_pin(p_user_id uuid, pin_input text, current_pin_input text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  pin_exists boolean;
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'A user is required.';
  END IF;
  IF pin_input IS NULL OR pin_input !~ '^[0-9]{4}$' THEN
    RAISE EXCEPTION 'PIN must contain exactly four digits.';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.transaction_pins WHERE user_id = p_user_id
  ) INTO pin_exists;

  IF pin_exists AND (current_pin_input IS NULL OR NOT public.verify_transaction_pin(p_user_id, current_pin_input)) THEN
    RAISE EXCEPTION 'Current PIN is incorrect or temporarily locked.';
  END IF;

  INSERT INTO public.transaction_pins (user_id, pin_hash, failed_attempts, locked_until)
  VALUES (p_user_id, extensions.crypt(pin_input, extensions.gen_salt('bf', 12)), 0, NULL)
  ON CONFLICT (user_id) DO UPDATE SET
    pin_hash = EXCLUDED.pin_hash,
    failed_attempts = 0,
    locked_until = NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.has_transaction_pin(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.verify_transaction_pin(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_transaction_pin(uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_transaction_pin(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.verify_transaction_pin(uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.set_transaction_pin(uuid, text, text) TO service_role;