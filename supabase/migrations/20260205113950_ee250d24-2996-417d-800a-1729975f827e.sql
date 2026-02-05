-- GATE DA Preparation Platform Database Schema

-- 1. Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  college TEXT,
  target_gate_year INTEGER,
  preferred_subjects TEXT[] DEFAULT '{}',
  elo_rating INTEGER DEFAULT 1500,
  total_questions_attempted INTEGER DEFAULT 0,
  correct_answers INTEGER DEFAULT 0,
  study_hours DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create subjects table
CREATE TABLE public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  icon TEXT,
  description TEXT,
  question_count INTEGER DEFAULT 0,
  color TEXT DEFAULT '#3b82f6',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create questions table with ELO rating
CREATE TABLE public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  options JSONB NOT NULL DEFAULT '[]',
  correct_option INTEGER NOT NULL,
  explanation TEXT,
  elo_rating INTEGER DEFAULT 1500,
  difficulty TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  times_attempted INTEGER DEFAULT 0,
  times_correct INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Create question_attempts table to track all attempts
CREATE TABLE public.question_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  selected_option INTEGER NOT NULL,
  is_correct BOOLEAN NOT NULL,
  user_elo_before INTEGER NOT NULL,
  user_elo_after INTEGER NOT NULL,
  question_elo_before INTEGER NOT NULL,
  question_elo_after INTEGER NOT NULL,
  time_taken_seconds INTEGER,
  attempted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Create user_question_history to track seen questions (prevents duplicates)
CREATE TABLE public.user_question_history (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  seen_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (user_id, question_id)
);

-- 6. Create mock_tests table
CREATE TABLE public.mock_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  duration_minutes INTEGER DEFAULT 180,
  total_questions INTEGER DEFAULT 65,
  total_marks DECIMAL(5,2) DEFAULT 100,
  subjects UUID[] DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Create mock_test_attempts table
CREATE TABLE public.mock_test_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mock_test_id UUID NOT NULL REFERENCES public.mock_tests(id) ON DELETE CASCADE,
  questions JSONB NOT NULL DEFAULT '[]',
  answers JSONB DEFAULT '{}',
  score DECIMAL(5,2),
  total_correct INTEGER DEFAULT 0,
  total_wrong INTEGER DEFAULT 0,
  total_unanswered INTEGER DEFAULT 0,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  time_taken_seconds INTEGER
);

-- 8. Create study_sessions table for tracking study time
CREATE TABLE public.study_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  session_type TEXT DEFAULT 'practice' CHECK (session_type IN ('practice', 'mock_test', 'review')),
  duration_minutes INTEGER DEFAULT 0,
  questions_attempted INTEGER DEFAULT 0,
  correct_answers INTEGER DEFAULT 0,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_question_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for subjects (public read)
CREATE POLICY "Anyone can view subjects" ON public.subjects
  FOR SELECT USING (true);

-- RLS Policies for questions (public read)
CREATE POLICY "Anyone can view questions" ON public.questions
  FOR SELECT USING (true);

-- RLS Policies for question_attempts (private to user)
CREATE POLICY "Users can view their own attempts" ON public.question_attempts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own attempts" ON public.question_attempts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for user_question_history (private to user)
CREATE POLICY "Users can view their own history" ON public.user_question_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own history" ON public.user_question_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for mock_tests (public read)
CREATE POLICY "Anyone can view mock tests" ON public.mock_tests
  FOR SELECT USING (true);

-- RLS Policies for mock_test_attempts (private to user)
CREATE POLICY "Users can view their own mock test attempts" ON public.mock_test_attempts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own mock test attempts" ON public.mock_test_attempts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own mock test attempts" ON public.mock_test_attempts
  FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for study_sessions (private to user)
CREATE POLICY "Users can view their own study sessions" ON public.study_sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own study sessions" ON public.study_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own study sessions" ON public.study_sessions
  FOR UPDATE USING (auth.uid() = user_id);

-- ELO Rating Calculation Function
CREATE OR REPLACE FUNCTION public.calculate_elo_change(
  user_elo INTEGER,
  question_elo INTEGER,
  is_correct BOOLEAN
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  k_factor INTEGER := 32;
  expected_score DECIMAL;
  actual_score DECIMAL;
  new_user_elo INTEGER;
  new_question_elo INTEGER;
BEGIN
  -- Calculate expected probability of user winning
  expected_score := 1.0 / (1.0 + POWER(10, (question_elo - user_elo)::DECIMAL / 400.0));
  
  -- Actual score (1 for correct, 0 for wrong)
  actual_score := CASE WHEN is_correct THEN 1.0 ELSE 0.0 END;
  
  -- Calculate new ELO ratings
  new_user_elo := user_elo + ROUND(k_factor * (actual_score - expected_score));
  new_question_elo := question_elo + ROUND(k_factor * (expected_score - actual_score));
  
  -- Ensure ELO doesn't go below 100
  new_user_elo := GREATEST(new_user_elo, 100);
  new_question_elo := GREATEST(new_question_elo, 100);
  
  RETURN jsonb_build_object(
    'new_user_elo', new_user_elo,
    'new_question_elo', new_question_elo,
    'elo_change', new_user_elo - user_elo
  );
END;
$$;

-- Function to record question attempt and update ELO ratings
CREATE OR REPLACE FUNCTION public.record_question_attempt(
  p_question_id UUID,
  p_selected_option INTEGER,
  p_time_taken_seconds INTEGER DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_user_elo INTEGER;
  v_question_elo INTEGER;
  v_correct_option INTEGER;
  v_is_correct BOOLEAN;
  v_elo_result JSONB;
  v_attempt_id UUID;
BEGIN
  -- Get current user
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User not authenticated';
  END IF;
  
  -- Get user's current ELO
  SELECT elo_rating INTO v_user_elo FROM profiles WHERE id = v_user_id;
  IF v_user_elo IS NULL THEN
    v_user_elo := 1500;
  END IF;
  
  -- Get question data
  SELECT elo_rating, correct_option INTO v_question_elo, v_correct_option 
  FROM questions WHERE id = p_question_id;
  
  IF v_question_elo IS NULL THEN
    RAISE EXCEPTION 'Question not found';
  END IF;
  
  -- Check if answer is correct
  v_is_correct := (p_selected_option = v_correct_option);
  
  -- Calculate new ELO ratings
  v_elo_result := calculate_elo_change(v_user_elo, v_question_elo, v_is_correct);
  
  -- Record the attempt
  INSERT INTO question_attempts (
    user_id, question_id, selected_option, is_correct,
    user_elo_before, user_elo_after, question_elo_before, question_elo_after,
    time_taken_seconds
  ) VALUES (
    v_user_id, p_question_id, p_selected_option, v_is_correct,
    v_user_elo, (v_elo_result->>'new_user_elo')::INTEGER,
    v_question_elo, (v_elo_result->>'new_question_elo')::INTEGER,
    p_time_taken_seconds
  ) RETURNING id INTO v_attempt_id;
  
  -- Update user's ELO rating and stats
  UPDATE profiles SET
    elo_rating = (v_elo_result->>'new_user_elo')::INTEGER,
    total_questions_attempted = total_questions_attempted + 1,
    correct_answers = correct_answers + CASE WHEN v_is_correct THEN 1 ELSE 0 END,
    updated_at = NOW()
  WHERE id = v_user_id;
  
  -- Update question's ELO rating and stats
  UPDATE questions SET
    elo_rating = (v_elo_result->>'new_question_elo')::INTEGER,
    times_attempted = times_attempted + 1,
    times_correct = times_correct + CASE WHEN v_is_correct THEN 1 ELSE 0 END,
    updated_at = NOW()
  WHERE id = p_question_id;
  
  -- Record in user's question history
  INSERT INTO user_question_history (user_id, question_id)
  VALUES (v_user_id, p_question_id)
  ON CONFLICT (user_id, question_id) DO NOTHING;
  
  RETURN jsonb_build_object(
    'attempt_id', v_attempt_id,
    'is_correct', v_is_correct,
    'correct_option', v_correct_option,
    'new_user_elo', (v_elo_result->>'new_user_elo')::INTEGER,
    'elo_change', (v_elo_result->>'elo_change')::INTEGER
  );
END;
$$;

-- Function to get adaptive questions (based on user's ELO, excluding seen questions)
CREATE OR REPLACE FUNCTION public.get_adaptive_questions(
  p_subject_id UUID DEFAULT NULL,
  p_limit INTEGER DEFAULT 10
)
RETURNS TABLE (
  id UUID,
  subject_id UUID,
  content TEXT,
  options JSONB,
  elo_rating INTEGER,
  difficulty TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_user_elo INTEGER;
BEGIN
  v_user_id := auth.uid();
  
  -- Get user's ELO rating
  SELECT COALESCE(p.elo_rating, 1500) INTO v_user_elo 
  FROM profiles p WHERE p.id = v_user_id;
  
  IF v_user_elo IS NULL THEN
    v_user_elo := 1500;
  END IF;
  
  RETURN QUERY
  SELECT 
    q.id,
    q.subject_id,
    q.content,
    q.options,
    q.elo_rating,
    q.difficulty
  FROM questions q
  WHERE 
    -- Filter by subject if provided
    (p_subject_id IS NULL OR q.subject_id = p_subject_id)
    -- Exclude questions already seen by user
    AND NOT EXISTS (
      SELECT 1 FROM user_question_history h 
      WHERE h.user_id = v_user_id AND h.question_id = q.id
    )
  -- Order by ELO proximity to user's ELO (closest first) with some randomization
  ORDER BY 
    ABS(q.elo_rating - v_user_elo) + (random() * 200)::INTEGER
  LIMIT p_limit;
END;
$$;

-- Trigger to update profile timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_questions_updated_at
  BEFORE UPDATE ON public.questions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Seed initial GATE DA subjects
INSERT INTO public.subjects (name, icon, description, color) VALUES
  ('Probability & Statistics', 'BarChart3', 'Random variables, distributions, Bayesian inference, hypothesis testing', '#3b82f6'),
  ('Linear Algebra', 'Grid3X3', 'Matrices, eigenvalues, vector spaces, linear transformations', '#8b5cf6'),
  ('Calculus & Optimization', 'TrendingUp', 'Differentiation, integration, gradient descent, convex optimization', '#10b981'),
  ('Programming & DSA', 'Code2', 'Python, data structures, algorithms, complexity analysis', '#f59e0b'),
  ('Database Systems', 'Database', 'SQL, normalization, transactions, indexing', '#ec4899'),
  ('Machine Learning', 'Brain', 'Supervised, unsupervised, neural networks, model evaluation', '#06b6d4'),
  ('Artificial Intelligence', 'Sparkles', 'Search algorithms, logic, planning, knowledge representation', '#f43f5e'),
  ('Deep Learning', 'Layers', 'CNNs, RNNs, transformers, regularization techniques', '#6366f1');