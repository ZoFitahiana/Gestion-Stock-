
-- Enums
CREATE TYPE public.app_role AS ENUM ('admin', 'user');
CREATE TYPE public.programme_type AS ENUM ('annonce', 'urgence', 'circulation_speciale');
CREATE TYPE public.programme_voies AS ENUM ('miakatra', 'midina', 'double_total');
CREATE TYPE public.programme_status AS ENUM ('passe', 'actif', 'futur');
CREATE TYPE public.signalement_type AS ENUM ('accident', 'panne', 'embouteillage', 'route_coupee', 'autre');
CREATE TYPE public.signalement_status AS ENUM ('nouveau', 'en_cours', 'resolu');
CREATE TYPE public.niveau_urgence AS ENUM ('faible', 'moyen', 'eleve', 'critique');
CREATE TYPE public.urgence_type AS ENUM ('accident', 'route_bloquee', 'meteo', 'manifestation', 'travaux');

-- Profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- User roles
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- has_role security definer
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Programmes
CREATE TABLE public.programmes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type programme_type NOT NULL DEFAULT 'annonce',
  description TEXT NOT NULL,
  heure TIME NOT NULL,
  date_programme DATE NOT NULL,
  voies programme_voies NOT NULL,
  status programme_status NOT NULL DEFAULT 'futur',
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.programmes ENABLE ROW LEVEL SECURITY;

-- Signalements
CREATE TABLE public.signalements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  titre TEXT NOT NULL,
  description TEXT NOT NULL,
  type signalement_type NOT NULL DEFAULT 'autre',
  localisation TEXT,
  image_url TEXT,
  niveau niveau_urgence NOT NULL DEFAULT 'moyen',
  status signalement_status NOT NULL DEFAULT 'nouveau',
  admin_response TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.signalements ENABLE ROW LEVEL SECURITY;

-- Urgences
CREATE TABLE public.urgences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type urgence_type NOT NULL,
  titre TEXT NOT NULL,
  description TEXT NOT NULL,
  localisation TEXT,
  niveau niveau_urgence NOT NULL DEFAULT 'moyen',
  active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.urgences ENABLE ROW LEVEL SECURITY;

-- Trigger: updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_programmes_updated BEFORE UPDATE ON public.programmes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_signalements_updated BEFORE UPDATE ON public.signalements
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_urgences_updated BEFORE UPDATE ON public.urgences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Auto-create profile + default role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- RLS policies
-- profiles
CREATE POLICY "profiles_self_select" ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "profiles_self_update" ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id);
CREATE POLICY "profiles_admin_all" ON public.profiles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- user_roles
CREATE POLICY "roles_self_view" ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "roles_admin_manage" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- programmes (public read, admin write)
CREATE POLICY "programmes_public_read" ON public.programmes FOR SELECT USING (true);
CREATE POLICY "programmes_admin_write" ON public.programmes FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- urgences (public read, admin write)
CREATE POLICY "urgences_public_read" ON public.urgences FOR SELECT USING (true);
CREATE POLICY "urgences_admin_write" ON public.urgences FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- signalements
CREATE POLICY "signalements_owner_read" ON public.signalements FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "signalements_owner_insert" ON public.signalements FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "signalements_owner_update" ON public.signalements FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "signalements_admin_all" ON public.signalements FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.programmes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.urgences;
ALTER PUBLICATION supabase_realtime ADD TABLE public.signalements;
