# System Purpose and Overview

## Introduction
This document outlines the purpose of the School Management System, a web-based application designed to enhance communication and administration within an educational institution. Developed using Node.js, Express, and MongoDB, the system aims to centralize user management and announcement dissemination.

## Purpose Statement
The primary purpose of this system is to provide a secure, reliable platform for administrators to manage user accounts (e.g., students and admins) and share targeted announcements with specific groups, such as students or staff. It replaces traditional communication methods (e.g., emails, bulletin boards) with a digital solution that ensures timely updates and improves organizational efficiency.

## Key Features
- **User Management**: Register and authenticate users with roles (e.g., "Student", "Admin") to control access.
- **Announcement System**: Allow admins to create, update, and delete announcements, with the admin's name displayed to recipients.
- **Targeted Communication**: Filter announcements by department or category (e.g., "Student", "Admin") to reach relevant audiences.
- **Data Integrity**: Ensure unique identifiers (e.g., registration numbers) and handle errors gracefully for a stable experience.
- **Scalability**: Support future additions like timetables or results management.

## Target Audience
- **Administrators**: Teachers or staff who create and manage announcements and user accounts.
- **Students**: Primary recipients of announcements, accessing updates relevant to their studies.
- **Developers**: Future maintainers or collaborators extending the system.

## Future Considerations
- Integrate additional modules (e.g., timetable, grade management).
- Add user authentication levels (e.g., lecturers, super-admins).
- Implement a frontend interface for better user interaction.
- Enhance security with role-based access control (RBAC).

## Technical Details
- **Technology**: Node.js, Express, Mongoose, MongoDB.
- **Current Status**: Includes user registration (/api/auth/register) and announcement creation (/api/announcements).
- **Known Issues**: Recent 500 Internal Server Error with silent Render logs; troubleshooting in progress.

## Version
- **Version**: v0.1
- **Last Updated**: 2025-10-12

## Contact
For questions or contributions, contact Okereke Faith Nneoma at faithokereke26@gmail.com.