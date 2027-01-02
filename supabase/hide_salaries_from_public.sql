-- Logged-out visitors must not be able to read teachers' salaries.
revoke select on public.teacher_profiles from anon;
grant select (id, bio_description, qualifications, years_experience, subjects, curricula, neighborhoods,
  available_at_school, available_at_student_home, available_at_teacher_home, verification_status,
  cnic_doc_url, degree_doc_url, is_accepting_students, is_star_teacher, rating_avg, reviews_count,
  updated_at, rate_type, rate_amount, teaching_modes, is_immediately_available, expertise_categories,
  doc_stars, intro_video_url, demo_times) on public.teacher_profiles to anon;
