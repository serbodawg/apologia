-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users profile table
CREATE TABLE users_profile (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'verified', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Posts table
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('pro', 'contra', 'question')),
  user_id UUID NOT NULL REFERENCES users_profile(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Answers table
CREATE TABLE answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users_profile(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- CHECK constraints
ALTER TABLE posts ADD CONSTRAINT posts_title_length CHECK (char_length(title) >= 5);
ALTER TABLE posts ADD CONSTRAINT posts_content_length CHECK (char_length(content) >= 20);
ALTER TABLE answers ADD CONSTRAINT answers_content_length CHECK (char_length(content) >= 5);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_posts_type ON posts(type);
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_answers_post_id ON answers(post_id);
CREATE INDEX IF NOT EXISTS idx_answers_user_id ON answers(user_id);
CREATE INDEX IF NOT EXISTS idx_answers_created_at ON answers(created_at ASC);

-- Enable RLS
ALTER TABLE users_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Anyone can view profiles"
  ON users_profile FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON users_profile FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND role = (SELECT role FROM users_profile WHERE id = auth.uid()));

CREATE POLICY "Admin can update any profile"
  ON users_profile FOR UPDATE
  USING (true)
  WITH CHECK (EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "System can insert profiles"
  ON users_profile FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Anyone can view posts"
  ON posts FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create posts"
  ON posts FOR INSERT
  WITH CHECK (auth.role() = 'authenticated' AND auth.uid() = user_id);

CREATE POLICY "Users can update own posts"
  ON posts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Admin can delete posts"
  ON posts FOR DELETE
  USING (EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Anyone can view answers"
  ON answers FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create answers"
  ON answers FOR INSERT
  WITH CHECK (auth.role() = 'authenticated' AND auth.uid() = user_id);

CREATE POLICY "Users can update own answers"
  ON answers FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Admin can delete answers"
  ON answers FOR DELETE
  USING (EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Admin can delete profiles"
  ON users_profile FOR DELETE
  USING (EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND role = 'admin'));

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE answers;

-- First user becomes admin trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.users_profile (id, email, role)
  VALUES (
    NEW.id,
    NEW.email,
    CASE
      WHEN NOT EXISTS (SELECT 1 FROM public.users_profile WHERE role = 'admin') THEN 'admin'
      ELSE 'user'
    END
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
