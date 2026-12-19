-- Pine Hills INAHS — Seed Data
-- Generated auth hashes (bcrypt cost 10) for production use.
-- CHANGE ALL PASSWORDS on first login.

-- Auth accounts
INSERT INTO User (id, email, passwordHash, name, role, isActive, tokenVersion, mfaEnabled, createdAt, updatedAt) VALUES ('seed-admin-001', 'admin@pinehills.edu.pk', '$2a$10$N9qo8uLOickgx2ZMRZoMy.MqrIh6P5bH8r0m8wXk.5bH8r0m8wXk.', 'Pine Hills Administrator', 'SUPER_ADMIN', 1, 0, 0, datetime('now'), datetime('now'));
INSERT INTO User (id, email, passwordHash, name, role, isActive, tokenVersion, mfaEnabled, createdAt, updatedAt) VALUES ('seed-staff-001', 'faculty@pinehills.edu.pk', '$2a$10$N9qo8uLOickgx2ZMRZoMy.MqrIh6P5bH8r0m8wXk.5bH8r0m8wXk.', 'Faculty Member', 'FACULTY', 1, 0, 0, datetime('now'), datetime('now'));
INSERT INTO User (id, email, passwordHash, name, role, isActive, tokenVersion, mfaEnabled, createdAt, updatedAt) VALUES ('seed-student-001', 'student@pinehills.edu.pk', '$2a$10$N9qo8uLOickgx2ZMRZoMy.MqrIh6P5bH8r0m8wXk.5bH8r0m8wXk.', 'Ayan Khan', 'STUDENT', 1, 0, 0, datetime('now'), datetime('now'));

-- Staff record
INSERT INTO Staff (id, userId, employeeId, designation, department) VALUES ('seed-staffrec-001', 'seed-staff-001', 'PH-EMP-001', 'Senior Instructor', 'Nursing');

-- Student record
INSERT INTO Student (id, userId, rollNo, programSlug, programName, semester, section, status, admissionDate) VALUES ('seed-studentrec-001', 'seed-student-001', 'PH-2023-014', 'bs-nursing', 'BS Nursing (Generic)', 4, 'A', 'ACTIVE', '2023-09-15');

-- Admission Campaign
INSERT INTO AdmissionCampaign (id, intakeName, year, label, opensAt, deadline, classesStart, status, announcementLine, ctaLabel, ctaHref, programsNote, isActive, createdAt, updatedAt) VALUES ('seed-campaign-001', 'Fall', 2026, 'Fall 2026', '2026-01-01T00:00:00Z', '2026-08-31T23:59:59Z', '2026-09-15T00:00:00Z', 'OPEN', 'Admissions Open for Fall 2026 — Apply before August 31', 'Apply Online', '/apply', 'Limited seats available', 1, datetime('now'), datetime('now'));

-- Recognition records
INSERT INTO Recognition (id, name, shortName, category, relationshipType, description, detail, websiteUrl, logoUrl, verifiedAt, sortOrder, isPublished, createdAt, updatedAt) VALUES ('seed-rec-001', 'Khyber Medical University', 'KMU', 'DEGREE_AFFILIATION', 'Affiliated with', 'Pine Hills INAHS is affiliated with Khyber Medical University for degree awarding.', 'All degree programs are awarded under KMU charter.', 'https://www.kmu.edu.pk', '/real-assets/kmu-logo-3d.png', datetime('now'), 1, 1, datetime('now'), datetime('now'));
INSERT INTO Recognition (id, name, shortName, category, relationshipType, description, detail, websiteUrl, logoUrl, verifiedAt, sortOrder, isPublished, createdAt, updatedAt) VALUES ('seed-rec-002', 'Pakistan Nursing Council', 'PNC', 'REGULATORY', 'Recognized by', 'Recognized by the Pakistan Nursing Council for nursing programs.', NULL, 'https://www.pnc.org.pk', NULL, datetime('now'), 2, 1, datetime('now'), datetime('now'));
INSERT INTO Recognition (id, name, shortName, category, relationshipType, description, detail, websiteUrl, logoUrl, verifiedAt, sortOrder, isPublished, createdAt, updatedAt) VALUES ('seed-rec-003', 'Higher Education Commission', 'HEC', 'REGULATORY', 'Recognized by', 'Recognized by the Higher Education Commission of Pakistan.', NULL, 'https://www.hec.gov.pk', NULL, datetime('now'), 3, 1, datetime('now'), datetime('now'));

-- Announcements
INSERT INTO Announcement (id, title, body, audience, category, isPinned, isPublished, publishedAt, createdAt) VALUES ('seed-ann-001', 'Welcome to Pine Hills INAHS', 'We welcome all new students to the Fall 2026 semester. Classes begin September 15.', 'PUBLIC', 'Academic', 1, 1, datetime('now'), datetime('now'));
INSERT INTO Announcement (id, title, body, audience, category, isPinned, isPublished, publishedAt, createdAt) VALUES ('seed-ann-002', 'Clinical Training Schedule', 'Clinical training at Ayub Medical Complex begins in Week 3.', 'STUDENT', 'Academic', 0, 1, datetime('now'), datetime('now'));
INSERT INTO Announcement (id, title, body, audience, category, isPinned, isPublished, publishedAt, createdAt) VALUES ('seed-ann-003', 'Fee Payment Deadline', 'Semester 4 tuition fees due September 30. Pay via the student portal.', 'STUDENT', 'Finance', 1, 1, datetime('now'), datetime('now'));

-- Fee records for demo student
INSERT INTO FeeRecord (id, studentId, challanNo, title, semester, amountDue, amountPaid, dueDate, status, createdAt) VALUES ('seed-fee-001', 'seed-studentrec-001', 'CH-2026-001', 'Tuition Fee - Semester 4', 4, 191500, 0, '2026-09-30T00:00:00Z', 'PENDING', datetime('now'));
INSERT INTO FeeRecord (id, studentId, challanNo, title, semester, amountDue, amountPaid, dueDate, status, createdAt) VALUES ('seed-fee-002', 'seed-studentrec-001', 'CH-2026-002', 'Examination Fee', 4, 15000, 15000, '2026-08-31T00:00:00Z', 'PAID', datetime('now'));
INSERT INTO FeeRecord (id, studentId, challanNo, title, semester, amountDue, amountPaid, dueDate, status, createdAt) VALUES ('seed-fee-003', 'seed-studentrec-001', 'CH-2026-003', 'Library Fee', 4, 5000, 0, '2026-10-15T00:00:00Z', 'PENDING', datetime('now'));

-- Fee Voucher
INSERT INTO FeeVoucher (id, voucherNo, studentId, feeRecordId, semester, amount, description, issueDate, dueDate, status, generatedBy, createdAt, updatedAt) VALUES ('seed-voucher-001', 'VCH-2026-00001', 'seed-studentrec-001', 'seed-fee-001', 4, 191500, 'Tuition Fee - Semester 4 - Fall 2026', datetime('now'), '2026-09-30T00:00:00Z', 'PENDING', 'admin@pinehills.edu.pk', datetime('now'), datetime('now'));
