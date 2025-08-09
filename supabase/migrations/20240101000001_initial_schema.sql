-- Enable RLS (Row Level Security)
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- Create custom types
CREATE TYPE user_role AS ENUM ('student', 'instructor', 'admin');
CREATE TYPE lecture_status AS ENUM ('draft', 'published', 'archived');

-- Create profiles table (extends auth.users)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    full_name TEXT NOT NULL,
    avatar_url TEXT,
    role user_role NOT NULL DEFAULT 'student',
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create lectures table
CREATE TABLE public.lectures (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    content TEXT, -- Rich text content for lecture materials
    instructor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    duration INTERVAL, -- Duration of the lecture
    scheduled_at TIMESTAMP WITH TIME ZONE,
    video_url TEXT, -- URL to video content
    thumbnail_url TEXT, -- Thumbnail image URL
    status lecture_status NOT NULL DEFAULT 'draft',
    tags TEXT[], -- Array of tags for categorization
    prerequisites TEXT[], -- Array of prerequisite topics
    difficulty_level INTEGER DEFAULT 1 CHECK (difficulty_level >= 1 AND difficulty_level <= 5),
    max_participants INTEGER,
    price DECIMAL(10,2) DEFAULT 0.00, -- Price in USD
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create enrollments table (many-to-many relationship)
CREATE TABLE public.enrollments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    lecture_id UUID REFERENCES public.lectures(id) ON DELETE CASCADE NOT NULL,
    enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    progress DECIMAL(5,2) DEFAULT 0.00 CHECK (progress >= 0 AND progress <= 100), -- Progress percentage
    rating INTEGER CHECK (rating >= 1 AND rating <= 5), -- Student rating of the lecture
    review TEXT, -- Student review
    -- Ensure unique enrollment per student-lecture pair
    UNIQUE(student_id, lecture_id)
);

-- Create lecture_materials table for additional resources
CREATE TABLE public.lecture_materials (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    lecture_id UUID REFERENCES public.lectures(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    file_url TEXT NOT NULL, -- URL to the material file
    file_type TEXT NOT NULL, -- e.g., 'pdf', 'video', 'link', 'document'
    file_size INTEGER, -- File size in bytes
    is_downloadable BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create lecture_sessions table for live sessions
CREATE TABLE public.lecture_sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    lecture_id UUID REFERENCES public.lectures(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    meeting_url TEXT, -- Video conference URL
    max_participants INTEGER,
    is_recording_enabled BOOLEAN DEFAULT false,
    recording_url TEXT, -- URL to session recording
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create session_attendees table for tracking attendance
CREATE TABLE public.session_attendees (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    session_id UUID REFERENCES public.lecture_sessions(id) ON DELETE CASCADE NOT NULL,
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    joined_at TIMESTAMP WITH TIME ZONE,
    left_at TIMESTAMP WITH TIME ZONE,
    attendance_duration INTERVAL, -- Calculated duration of attendance
    -- Ensure unique attendance per student-session pair
    UNIQUE(session_id, student_id)
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lectures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lecture_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lecture_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_attendees ENABLE ROW LEVEL SECURITY;

-- Create RLS policies

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles
    FOR SELECT USING (true);

CREATE POLICY "Users can insert own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- Lectures policies
CREATE POLICY "Published lectures are viewable by everyone" ON public.lectures
    FOR SELECT USING (status = 'published' OR instructor_id = auth.uid());

CREATE POLICY "Instructors can insert own lectures" ON public.lectures
    FOR INSERT WITH CHECK (instructor_id = auth.uid());

CREATE POLICY "Instructors can update own lectures" ON public.lectures
    FOR UPDATE USING (instructor_id = auth.uid());

CREATE POLICY "Instructors can delete own lectures" ON public.lectures
    FOR DELETE USING (instructor_id = auth.uid());

-- Enrollments policies
CREATE POLICY "Students can view own enrollments" ON public.enrollments
    FOR SELECT USING (student_id = auth.uid());

CREATE POLICY "Students can enroll in lectures" ON public.enrollments
    FOR INSERT WITH CHECK (student_id = auth.uid());

CREATE POLICY "Students can update own enrollments" ON public.enrollments
    FOR UPDATE USING (student_id = auth.uid());

-- Lecture materials policies
CREATE POLICY "Materials viewable by enrolled students and instructors" ON public.lecture_materials
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.lectures l 
            WHERE l.id = lecture_id 
            AND (l.instructor_id = auth.uid() OR l.status = 'published')
        )
    );

CREATE POLICY "Instructors can manage own lecture materials" ON public.lecture_materials
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.lectures l 
            WHERE l.id = lecture_id AND l.instructor_id = auth.uid()
        )
    );

-- Session policies
CREATE POLICY "Sessions viewable by enrolled students and instructors" ON public.lecture_sessions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.lectures l 
            WHERE l.id = lecture_id 
            AND (l.instructor_id = auth.uid() OR l.status = 'published')
        )
    );

CREATE POLICY "Instructors can manage own lecture sessions" ON public.lecture_sessions
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.lectures l 
            WHERE l.id = lecture_id AND l.instructor_id = auth.uid()
        )
    );

-- Attendance policies
CREATE POLICY "Students can view own attendance" ON public.session_attendees
    FOR SELECT USING (student_id = auth.uid());

CREATE POLICY "Students can record own attendance" ON public.session_attendees
    FOR INSERT WITH CHECK (student_id = auth.uid());

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.lectures
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

-- Create indexes for better performance
CREATE INDEX idx_lectures_instructor ON public.lectures(instructor_id);
CREATE INDEX idx_lectures_status ON public.lectures(status);
CREATE INDEX idx_lectures_scheduled_at ON public.lectures(scheduled_at);
CREATE INDEX idx_enrollments_student ON public.enrollments(student_id);
CREATE INDEX idx_enrollments_lecture ON public.enrollments(lecture_id);
CREATE INDEX idx_lecture_materials_lecture ON public.lecture_materials(lecture_id);
CREATE INDEX idx_lecture_sessions_lecture ON public.lecture_sessions(lecture_id);
CREATE INDEX idx_session_attendees_session ON public.session_attendees(session_id);
CREATE INDEX idx_session_attendees_student ON public.session_attendees(student_id);

-- Create search index for lectures
CREATE INDEX idx_lectures_search ON public.lectures USING gin(to_tsvector('english', title || ' ' || coalesce(description, '')));

-- Create function to handle user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, avatar_url)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
        NEW.raw_user_meta_data->>'avatar_url'
    );
    RETURN NEW;
END;
$$ language 'plpgsql' security definer;

-- Create trigger for new user signup
CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();