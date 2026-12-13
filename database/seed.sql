USE applytrack;


-- Sample records use dates relative to today so follow-ups remain current.
INSERT INTO applications (
  company_name, job_title, location, job_url, application_date, status, notes, follow_up_date
) VALUES
  ('Northstar Analytics', 'Junior Data Analyst', 'Toronto, ON', 'https://example.com/jobs/101', CURDATE() - INTERVAL 12 DAY, 'Applied', 'Sent a thank-you note after applying.', CURDATE() - INTERVAL 3 DAY),
  ('Maple Leaf Software', 'Frontend Developer', 'Remote', 'https://example.com/jobs/102', CURDATE() - INTERVAL 9 DAY, 'Interview', 'First-round interview completed.', CURDATE() + INTERVAL 2 DAY),
  ('BrightPath Health', 'Product Support Specialist', NULL, 'https://example.com/jobs/103', CURDATE() - INTERVAL 7 DAY, 'Applied', NULL, CURDATE() + INTERVAL 6 DAY),
  ('Cedar Financial', 'Business Analyst', 'Toronto, ON', NULL, CURDATE() - INTERVAL 20 DAY, 'Rejected', 'Received a polite rejection.', CURDATE() - INTERVAL 8 DAY),
  ('Bluebird Robotics', 'QA Engineer', 'Waterloo, ON', 'https://example.com/jobs/105', CURDATE() - INTERVAL 5 DAY, 'Applied', 'Follow up with the recruiter next week.', CURDATE() + INTERVAL 14 DAY),
  ('Harbour Design Co.', 'UX Designer', 'Remote', 'https://example.com/jobs/106', CURDATE() - INTERVAL 16 DAY, 'Offer', 'Offer received; reviewing the details.', CURDATE() - INTERVAL 1 DAY),
  ('Evergreen Education', 'Technical Writer', NULL, NULL, CURDATE() - INTERVAL 2 DAY, 'Applied', 'Role focuses on learning materials.', NULL),
  ('Summit Cloud Services', 'Cloud Operations Associate', 'Ottawa, ON', 'https://example.com/jobs/108', CURDATE() - INTERVAL 11 DAY, 'Interview', NULL, CURDATE() + INTERVAL 5 DAY),
  ('Juniper Market', 'Marketing Coordinator', 'Montreal, QC', 'https://example.com/jobs/109', CURDATE() - INTERVAL 4 DAY, 'Applied', 'Found this role through the company careers page.', CURDATE() + INTERVAL 30 DAY),
  ('Riverstone Energy', 'Project Coordinator', 'Hamilton, ON', 'https://example.com/jobs/110', CURDATE() - INTERVAL 18 DAY, 'Rejected', NULL, NULL),
  ('Open Door Logistics', 'Operations Associate', 'Mississauga, ON', 'https://example.com/jobs/111', CURDATE() - INTERVAL 6 DAY, 'Applied', 'Check in if there is no response.', CURDATE() - INTERVAL 2 DAY);
