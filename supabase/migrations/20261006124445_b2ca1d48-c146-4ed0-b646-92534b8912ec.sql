CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

CREATE TABLE public.profiles (
  user_id uuid PRIMARY KEY,
  full_name text,
  phone_number text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own profile" ON public.profiles
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.saved_meters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  nickname text NOT NULL,
  disco text NOT NULL,
  meter_number text NOT NULL,
  account_type text NOT NULL,
  customer_name text NOT NULL,
  band text NOT NULL,
  last_recharged timestamptz,
  total_spend numeric NOT NULL DEFAULT 0,
  low_unit_threshold numeric NOT NULL DEFAULT 20,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT saved_meters_user_disco_meter_key UNIQUE (user_id, disco, meter_number)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_meters TO authenticated;
GRANT ALL ON public.saved_meters TO service_role;
ALTER TABLE public.saved_meters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own saved meters" ON public.saved_meters
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.transactions (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL,
  reference text NOT NULL,
  disco text NOT NULL,
  meter_number text NOT NULL,
  customer_name text NOT NULL,
  account_type text NOT NULL,
  amount numeric NOT NULL,
  vat numeric NOT NULL DEFAULT 0,
  service_fee numeric NOT NULL DEFAULT 0,
  units numeric NOT NULL DEFAULT 0,
  band text NOT NULL,
  token text,
  status text NOT NULL,
  method text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transactions TO authenticated;
GRANT ALL ON public.transactions TO service_role;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own transactions" ON public.transactions
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.transaction_pins (
  user_id uuid PRIMARY KEY,
  pin_hash text NOT NULL,
  failed_attempts integer NOT NULL DEFAULT 0,
  locked_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.transaction_pins TO service_role;
ALTER TABLE public.transaction_pins ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.update_voltify_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_voltify_updated_at();
CREATE TRIGGER update_saved_meters_updated_at
  BEFORE UPDATE ON public.saved_meters
  FOR EACH ROW EXECUTE FUNCTION public.update_voltify_updated_at();
CREATE TRIGGER update_transactions_updated_at
  BEFORE UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.update_voltify_updated_at();
CREATE TRIGGER update_transaction_pins_updated_at
  BEFORE UPDATE ON public.transaction_pins
  FOR EACH ROW EXECUTE FUNCTION public.update_voltify_updated_at();

CREATE OR REPLACE FUNCTION public.has_transaction_pin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, extensions
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.transaction_pins
    WHERE user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.verify_transaction_pin(pin_input text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  caller_id uuid := auth.uid();
  pin_row public.transaction_pins%ROWTYPE;
  next_attempts integer;
BEGIN
  IF caller_id IS NULL OR pin_input IS NULL OR pin_input !~ '^[0-9]{4}$' THEN
    RETURN false;
  END IF;

  SELECT * INTO pin_row
  FROM public.transaction_pins
  WHERE user_id = caller_id
  FOR UPDATE;

  IF NOT FOUND OR (pin_row.locked_until IS NOT NULL AND pin_row.locked_until > now()) THEN
    RETURN false;
  END IF;

  IF extensions.crypt(pin_input, pin_row.pin_hash) = pin_row.pin_hash THEN
    UPDATE public.transaction_pins
    SET failed_attempts = 0, locked_until = NULL
    WHERE user_id = caller_id;
    RETURN true;
  END IF;

  next_attempts := CASE
    WHEN pin_row.locked_until IS NOT NULL AND pin_row.locked_until <= now() THEN 1
    ELSE pin_row.failed_attempts + 1
  END;

  UPDATE public.transaction_pins
  SET failed_attempts = next_attempts,
      locked_until = CASE WHEN next_attempts >= 5 THEN now() + interval '15 minutes' ELSE NULL END
  WHERE user_id = caller_id;

  RETURN false;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_transaction_pin(pin_input text, current_pin_input text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  caller_id uuid := auth.uid();
  pin_exists boolean;
BEGIN
  IF caller_id IS NULL THEN
    RAISE EXCEPTION 'Sign in is required.';
  END IF;
  IF pin_input IS NULL OR pin_input !~ '^[0-9]{4}$' THEN
    RAISE EXCEPTION 'PIN must contain exactly four digits.';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.transaction_pins WHERE user_id = caller_id
  ) INTO pin_exists;

  IF pin_exists AND (current_pin_input IS NULL OR NOT public.verify_transaction_pin(current_pin_input)) THEN
    RAISE EXCEPTION 'Current PIN is incorrect or temporarily locked.';
  END IF;

  INSERT INTO public.transaction_pins (user_id, pin_hash, failed_attempts, locked_until)
  VALUES (caller_id, extensions.crypt(pin_input, extensions.gen_salt('bf', 12)), 0, NULL)
  ON CONFLICT (user_id) DO UPDATE SET
    pin_hash = EXCLUDED.pin_hash,
    failed_attempts = 0,
    locked_until = NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.has_transaction_pin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.verify_transaction_pin(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.set_transaction_pin(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_transaction_pin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.verify_transaction_pin(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_transaction_pin(text, text) TO authenticated;