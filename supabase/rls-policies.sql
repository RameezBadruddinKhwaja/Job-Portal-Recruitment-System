-- Row Level Security Policies

-- Users table policies
CREATE POLICY "Users can view their own profile"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

-- Candidates table policies
CREATE POLICY "Anyone can view candidate profiles"
  ON public.candidates FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Candidates can insert their own profile"
  ON public.candidates FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Candidates can update their own profile"
  ON public.candidates FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Candidates can delete their own profile"
  ON public.candidates FOR DELETE
  USING (auth.uid() = user_id);

-- Employers table policies
CREATE POLICY "Anyone can view employer profiles"
  ON public.employers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Employers can insert their own profile"
  ON public.employers FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Employers can update their own profile"
  ON public.employers FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Employers can delete their own profile"
  ON public.employers FOR DELETE
  USING (auth.uid() = user_id);

-- Jobs table policies
CREATE POLICY "Anyone can view active jobs"
  ON public.jobs FOR SELECT
  USING (is_active = true OR employer_id IN (
    SELECT id FROM public.employers WHERE user_id = auth.uid()
  ));

CREATE POLICY "Employers can insert their own jobs"
  ON public.jobs FOR INSERT
  WITH CHECK (employer_id IN (
    SELECT id FROM public.employers WHERE user_id = auth.uid()
  ));

CREATE POLICY "Employers can update their own jobs"
  ON public.jobs FOR UPDATE
  USING (employer_id IN (
    SELECT id FROM public.employers WHERE user_id = auth.uid()
  ));

CREATE POLICY "Employers can delete their own jobs"
  ON public.jobs FOR DELETE
  USING (employer_id IN (
    SELECT id FROM public.employers WHERE user_id = auth.uid()
  ));

-- Applications table policies
CREATE POLICY "Candidates can view their own applications"
  ON public.applications FOR SELECT
  USING (
    candidate_id IN (SELECT id FROM public.candidates WHERE user_id = auth.uid())
    OR
    job_id IN (
      SELECT j.id FROM public.jobs j
      JOIN public.employers e ON j.employer_id = e.id
      WHERE e.user_id = auth.uid()
    )
  );

CREATE POLICY "Candidates can insert their own applications"
  ON public.applications FOR INSERT
  WITH CHECK (
    candidate_id IN (SELECT id FROM public.candidates WHERE user_id = auth.uid())
  );

CREATE POLICY "Candidates can update their own applications"
  ON public.applications FOR UPDATE
  USING (
    candidate_id IN (SELECT id FROM public.candidates WHERE user_id = auth.uid())
  );

CREATE POLICY "Employers can update applications for their jobs"
  ON public.applications FOR UPDATE
  USING (
    job_id IN (
      SELECT j.id FROM public.jobs j
      JOIN public.employers e ON j.employer_id = e.id
      WHERE e.user_id = auth.uid()
    )
  );

CREATE POLICY "Candidates can delete their own applications"
  ON public.applications FOR DELETE
  USING (
    candidate_id IN (SELECT id FROM public.candidates WHERE user_id = auth.uid())
  );

-- Resumes table policies
CREATE POLICY "Candidates can view their own resumes"
  ON public.resumes FOR SELECT
  USING (
    candidate_id IN (SELECT id FROM public.candidates WHERE user_id = auth.uid())
  );

CREATE POLICY "Employers can view resumes of applicants"
  ON public.resumes FOR SELECT
  USING (
    candidate_id IN (
      SELECT a.candidate_id FROM public.applications a
      JOIN public.jobs j ON a.job_id = j.id
      JOIN public.employers e ON j.employer_id = e.id
      WHERE e.user_id = auth.uid()
    )
  );

CREATE POLICY "Candidates can insert their own resumes"
  ON public.resumes FOR INSERT
  WITH CHECK (
    candidate_id IN (SELECT id FROM public.candidates WHERE user_id = auth.uid())
  );

CREATE POLICY "Candidates can delete their own resumes"
  ON public.resumes FOR DELETE
  USING (
    candidate_id IN (SELECT id FROM public.candidates WHERE user_id = auth.uid())
  );

-- Interviews table policies
CREATE POLICY "Users can view interviews they're involved in"
  ON public.interviews FOR SELECT
  USING (
    interviewer_id = auth.uid()
    OR
    application_id IN (
      SELECT id FROM public.applications
      WHERE candidate_id IN (SELECT id FROM public.candidates WHERE user_id = auth.uid())
    )
    OR
    application_id IN (
      SELECT a.id FROM public.applications a
      JOIN public.jobs j ON a.job_id = j.id
      JOIN public.employers e ON j.employer_id = e.id
      WHERE e.user_id = auth.uid()
    )
  );

CREATE POLICY "Employers can insert interviews for their jobs"
  ON public.interviews FOR INSERT
  WITH CHECK (
    application_id IN (
      SELECT a.id FROM public.applications a
      JOIN public.jobs j ON a.job_id = j.id
      JOIN public.employers e ON j.employer_id = e.id
      WHERE e.user_id = auth.uid()
    )
  );

CREATE POLICY "Employers and interviewers can update interviews"
  ON public.interviews FOR UPDATE
  USING (
    interviewer_id = auth.uid()
    OR
    application_id IN (
      SELECT a.id FROM public.applications a
      JOIN public.jobs j ON a.job_id = j.id
      JOIN public.employers e ON j.employer_id = e.id
      WHERE e.user_id = auth.uid()
    )
  );

-- Notes table policies
CREATE POLICY "Users can view notes they created"
  ON public.notes FOR SELECT
  USING (
    user_id = auth.uid()
    OR
    (NOT is_private AND application_id IN (
      SELECT a.id FROM public.applications a
      JOIN public.jobs j ON a.job_id = j.id
      JOIN public.employers e ON j.employer_id = e.id
      WHERE e.user_id = auth.uid()
    ))
  );

CREATE POLICY "Users can insert notes on applications they have access to"
  ON public.notes FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND
    (
      application_id IN (
        SELECT id FROM public.applications
        WHERE candidate_id IN (SELECT id FROM public.candidates WHERE user_id = auth.uid())
      )
      OR
      application_id IN (
        SELECT a.id FROM public.applications a
        JOIN public.jobs j ON a.job_id = j.id
        JOIN public.employers e ON j.employer_id = e.id
        WHERE e.user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can update their own notes"
  ON public.notes FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own notes"
  ON public.notes FOR DELETE
  USING (user_id = auth.uid());

-- Notifications table policies
CREATE POLICY "Users can view their own notifications"
  ON public.notifications FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "System can insert notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update their own notifications"
  ON public.notifications FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own notifications"
  ON public.notifications FOR DELETE
  USING (user_id = auth.uid());

-- Saved Jobs policies
CREATE POLICY "Candidates can view their own saved jobs"
  ON public.saved_jobs FOR SELECT
  USING (candidate_id IN (SELECT id FROM public.candidates WHERE user_id = auth.uid()));

CREATE POLICY "Candidates can insert their own saved jobs"
  ON public.saved_jobs FOR INSERT
  WITH CHECK (candidate_id IN (SELECT id FROM public.candidates WHERE user_id = auth.uid()));

CREATE POLICY "Candidates can delete their own saved jobs"
  ON public.saved_jobs FOR DELETE
  USING (candidate_id IN (SELECT id FROM public.candidates WHERE user_id = auth.uid()));

-- Activity Logs policies
CREATE POLICY "Users can view their own activity logs"
  ON public.activity_logs FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "System can insert activity logs"
  ON public.activity_logs FOR INSERT
  WITH CHECK (true);

-- Admin policies (for admin role)
CREATE POLICY "Admins can view all data"
  ON public.users FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );
