-- Keep the authoritative financial triage mapping aligned with the Part 7 flow.
-- Student Welfare remains available for general_student_concerns; fee and
-- scholarship concerns route to Financial Aid & Scholarships (D02).
delete from public.support_category_departments
where category_id = 'financial_difficulties'
  and department_id = 'D05';

insert into public.support_category_departments (category_id, department_id)
values ('financial_difficulties', 'D02')
on conflict (category_id, department_id) do nothing;
