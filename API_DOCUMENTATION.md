# Student Information Board API Documentation

(Last Updated: October 08, 2025)

## Overview

This is the API documentation for the Student Information Board backend, a RESTful service hosted on Render. It handles user authentication, events, and announcements for a student management system. Frontend developers can use this guide to integrate the API into their applications.

## Base URL

- **Production**: `https://student-board-backend.onrender.com`
- **Note**: Use this URL for all API calls. No trailing slash needed.

## Authentication

The API uses JWT (JSON Web Token) for authentication. Frontend devs must handle token storage (e.g., in localStorage or context) and include it in requests to protected endpoints.

### Get Token (Login)

- **Endpoint**: `/api/auth/login`
- **Method**: `POST`
- **Headers**:
  - `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "username": "admin",
    "password": "yourpassword"
  }
  ```
