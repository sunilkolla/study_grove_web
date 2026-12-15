-- Run if `npm run seed:questions` fails with "permission denied for table practice_questions".
-- SQL-created tables need explicit grants for the service_role (seed script / server admin).

grant select, insert, update, delete on table public.practice_questions to service_role;