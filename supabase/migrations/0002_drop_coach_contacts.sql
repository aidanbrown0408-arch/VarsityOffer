-- Low-risk model (decided 2026-11-30): VarsityOffer no longer stores coach names, emails,
-- phones or staff-change news. Programs keep public facts plus links to official pages.
-- Athletes copy a coach's details from the school's official staff page themselves.
drop table if exists staff_changes;
drop table if exists coaches;
drop type if exists email_type;
