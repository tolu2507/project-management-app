# Project Management App API Documentation

This document outlines the REST API endpoints required for the Project Management application, including the newly requested auth workflows, dynamic roles, file uploads, and push notifications.

## Base URL
All API requests should be prefixed with `/api`.
Authentication token (Bearer) should be passed in the `Authorization` header for protected routes.

---

## 1. Authentication

### `POST /api/auth/signup`
Creates a new user account and returns the user object along with an authentication token.
- **Request Body:**
  ```json
  {
    "name": "Full Name",
    "email": "user@example.com",
    "password": "password123",
    "role": "string (Role Name)"
  }
  ```
- **Response:**
  ```json
  {
    "user": {
      "id": "string",
      "name": "string",
      "email": "string",
      "role": "string",
      "avatar": "string (optional)"
    },
    "token": "string (jwt)"
  }
  ```

### `POST /api/auth/login`
Authenticates a user and returns their profile with a token.
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response:**
  ```json
  {
    "user": {
      "id": "string",
      "name": "string",
      "email": "string",
      "role": "string",
      "avatar": "string (optional)"
    },
    "token": "string (jwt)"
  }
  ```

### `POST /api/auth/forgot-password`
Initiates a password reset workflow.
- **Request Body:**
  ```json
  {
    "email": "user@example.com"
  }
  ```
- **Response:**
  ```json
  {
    "message": "Password reset link sent to your email."
  }
  ```

### `POST /api/auth/reset-password`
Sets a new password using a token from the forgot-password flow.
- **Request Body:**
  ```json
  {
    "password": "newpassword123",
    "token": "reset-token-string"
  }
  ```
- **Response:**
  ```json
  {
    "message": "Password has been successfully reset."
  }
  ```

---

## 2. Roles Management (Dynamic Roles)

### `GET /api/roles`
Retrieves a list of all dynamic roles in the system.
- **Request Parameters:** None
- **Response:**
  ```json
  [
    {
      "id": "string",
      "name": "string",
      "permissions": ["string (e.g., 'manage_projects')"]
    }
  ]
  ```

### `POST /api/roles`
Creates a new role (typically for Admin settings).
- **Request Body:**
  ```json
  {
    "name": "string",
    "permissions": ["string"]
  }
  ```
- **Response:**
  ```json
  {
    "id": "string",
    "name": "string",
    "permissions": ["string"]
  }
  ```

---

## 3. Users

### `GET /api/users`
Retrieves a list of all users.
- **Request Parameters:** None
- **Response:**
  ```json
  [
    {
      "id": "string",
      "name": "string",
      "email": "string",
      "role": "string",
      "avatar": "string (optional)"
    }
  ]
  ```

### `POST /api/users`
Admin endpoint to invite/create a new user.
- **Request Body:**
  ```json
  {
    "name": "string",
    "email": "string",
    "role": "string"
  }
  ```
- **Response:**
  ```json
  {
    "id": "string",
    "name": "string",
    "email": "string",
    "role": "string",
    "avatar": "string (optional)"
  }
  ```

---

## 4. Projects

### `GET /api/projects`
Retrieves a list of all projects.
- **Request Parameters:** None
- **Response:**
  ```json
  [
    {
      "id": "string",
      "name": "string",
      "description": "string",
      "startDate": "string (YYYY-MM-DD)",
      "endDate": "string (YYYY-MM-DD)",
      "status": "Active" | "Completed" | "On-hold",
      "percentageComplete": 0,
      "assignedTeamMembers": ["string (User IDs)"]
    }
  ]
  ```

### `GET /api/projects/:id`
Retrieves a specific project by ID.
- **Path Parameters:** `id` (string)
- **Response:**
  ```json
  {
    "id": "string",
    "name": "string",
    "description": "string",
    "startDate": "string (YYYY-MM-DD)",
    "endDate": "string (YYYY-MM-DD)",
    "status": "Active" | "Completed" | "On-hold",
    "percentageComplete": 0,
    "assignedTeamMembers": ["string (User IDs)"]
  }
  ```

### `POST /api/projects`
Creates a new project.
- **Request Body:**
  ```json
  {
    "name": "string",
    "description": "string",
    "startDate": "string (YYYY-MM-DD)",
    "endDate": "string (YYYY-MM-DD)",
    "status": "Active" | "Completed" | "On-hold",
    "percentageComplete": 0,
    "assignedTeamMembers": ["string (User IDs)"]
  }
  ```
- **Response:**
  ```json
  {
    "id": "string",
    "name": "string",
    "description": "string",
    "startDate": "string (YYYY-MM-DD)",
    "endDate": "string (YYYY-MM-DD)",
    "status": "Active" | "Completed" | "On-hold",
    "percentageComplete": 0,
    "assignedTeamMembers": ["string (User IDs)"]
  }
  ```

---

## 5. Tasks

### `GET /api/tasks`
Retrieves all tasks across all projects.
- **Request Parameters:** None
- **Response:**
  ```json
  [
    {
      "id": "string",
      "projectId": "string",
      "name": "string",
      "description": "string",
      "startDate": "string (YYYY-MM-DD)",
      "endDate": "string (YYYY-MM-DD)",
      "status": "Not Started" | "In Progress" | "Blocked" | "Completed",
      "assignedTo": ["string (User IDs)"],
      "weight": 1,
      "percentageComplete": 0,
      "attachments": ["string (URLs)"]
    }
  ]
  ```

### `GET /api/projects/:projectId/tasks`
Retrieves tasks for a specific project.
- **Path Parameters:** `projectId` (string)
- **Response:**
  ```json
  [
    {
      "id": "string",
      "projectId": "string",
      "name": "string",
      "description": "string",
      "startDate": "string (YYYY-MM-DD)",
      "endDate": "string (YYYY-MM-DD)",
      "status": "Not Started" | "In Progress" | "Blocked" | "Completed",
      "assignedTo": ["string (User IDs)"],
      "weight": 1,
      "percentageComplete": 0,
      "attachments": ["string (URLs)"]
    }
  ]
  ```

### `POST /api/tasks`
Creates a new task.
- **Request Body:**
  ```json
  {
    "projectId": "string",
    "name": "string",
    "description": "string",
    "startDate": "string (YYYY-MM-DD)",
    "endDate": "string (YYYY-MM-DD)",
    "status": "Not Started" | "In Progress" | "Blocked" | "Completed",
    "assignedTo": ["string (User IDs)"],
    "weight": 1,
    "percentageComplete": 0,
    "attachments": ["string (URLs)"]
  }
  ```
- **Response:**
  ```json
  {
    "id": "string",
    "projectId": "string",
    "name": "string",
    "description": "string",
    "startDate": "string (YYYY-MM-DD)",
    "endDate": "string (YYYY-MM-DD)",
    "status": "Not Started" | "In Progress" | "Blocked" | "Completed",
    "assignedTo": ["string (User IDs)"],
    "weight": 1,
    "percentageComplete": 0,
    "attachments": ["string (URLs)"]
  }
  ```

### `PATCH /api/tasks/:id`
Updates a task's details.
- **Path Parameters:** `id` (string)
- **Request Body:**
  ```json
  {
    "name": "string (optional)",
    "status": "Not Started" | "In Progress" | "Blocked" | "Completed (optional)",
    "percentageComplete": 50
  }
  ```
- **Response:**
  ```json
  {
    "id": "string",
    "projectId": "string",
    "name": "string",
    "description": "string",
    "startDate": "string (YYYY-MM-DD)",
    "endDate": "string (YYYY-MM-DD)",
    "status": "Not Started" | "In Progress" | "Blocked" | "Completed",
    "assignedTo": ["string (User IDs)"],
    "weight": 1,
    "percentageComplete": 50,
    "attachments": ["string (URLs)"]
  }
  ```

### `PATCH /api/tasks/:id/status`
Updates a task's status specifically.
- **Path Parameters:** `id` (string)
- **Request Body:**
  ```json
  {
    "status": "Not Started" | "In Progress" | "Blocked" | "Completed"
  }
  ```
- **Response:**
  ```json
  {
    "id": "string",
    "projectId": "string",
    "name": "string",
    "description": "string",
    "startDate": "string (YYYY-MM-DD)",
    "endDate": "string (YYYY-MM-DD)",
    "status": "Not Started" | "In Progress" | "Blocked" | "Completed",
    "assignedTo": ["string (User IDs)"],
    "weight": 1,
    "percentageComplete": 0,
    "attachments": ["string (URLs)"]
  }
  ```

---

## 6. File Uploads

### `POST /api/upload`
Uploads files and images (e.g. avatars, task attachments). Note: This is typically handled via `multipart/form-data`.
- **Request Body (FormData):** 
  - `file`: (Binary File Data)
- **Response:**
  ```json
  {
    "url": "string (CDN/S3 URL)",
    "filename": "string"
  }
  ```

---

## 7. Push Notifications

### `POST /api/notifications/push`
Sends a push notification to a specific user.
- **Request Body:**
  ```json
  {
    "userId": "string",
    "title": "string",
    "body": "string"
  }
  ```
- **Response:**
  ```json
  {
    "success": true
  }
  ```

---

## 8. Reports & Analytics

### `GET /api/reports/performance`
Retrieves performance metrics and historical trends for the dashboard.
- **Request Parameters:** None
- **Response:**
  ```json
  {
    "tasksCompleted": 42,
    "averageScore": 4.5,
    "efficiency": 95,
    "onTimeDelivery": 98,
    "historicalTrends": [
      {
        "month": "string",
        "efficiency": 95
      }
    ]
  }
  ```

---

## 9. Messages & Channels (Chat System)

### `GET /api/channels`
Retrieves available chat channels.
- **Request Parameters:** None
- **Response:**
  ```json
  [
    {
      "id": "string",
      "name": "string"
    }
  ]
  ```

### `POST /api/channels`
Creates a new chat channel.
- **Request Body:**
  ```json
  {
    "name": "string"
  }
  ```
- **Response:**
  ```json
  {
    "id": "string",
    "name": "string"
  }
  ```

### `GET /api/messages`
Retrieves messages, optionally filtered by channel.
- **Query Parameters:** `channelId` (optional string)
- **Response:**
  ```json
  [
    {
      "id": "string",
      "channelId": "string (optional)",
      "recipientId": "string (optional)",
      "senderId": "string",
      "content": "string",
      "timestamp": "string"
    }
  ]
  ```

### `POST /api/messages`
Sends a new message.
- **Request Body:**
  ```json
  {
    "channelId": "string (optional)",
    "recipientId": "string (optional)",
    "senderId": "string",
    "content": "string",
    "timestamp": "string"
  }
  ```
- **Response:**
  ```json
  {
    "id": "string",
    "channelId": "string (optional)",
    "recipientId": "string (optional)",
    "senderId": "string",
    "content": "string",
    "timestamp": "string"
  }
  ```

---

## 10. Assets & Documents

### `GET /api/assets`
Retrieves a list of all uploaded assets and documents.
- **Request Parameters:** None
- **Response:**
  ```json
  [
    {
      "id": "string",
      "name": "string",
      "type": "string (e.g. image, pdf, video)",
      "size": "string (e.g. 2.4 MB)",
      "date": "string",
      "project": "string",
      "author": "string",
      "url": "string"
    }
  ]
  ```

### `POST /api/assets`
Registers a new asset in the system (after successful upload).
- **Request Body:**
  ```json
  {
    "name": "string",
    "type": "string (e.g. image, pdf, video)",
    "size": "string (e.g. 2.4 MB)",
    "date": "string",
    "project": "string",
    "author": "string",
    "url": "string"
  }
  ```
- **Response:**
  ```json
  {
    "id": "string",
    "name": "string",
    "type": "string (e.g. image, pdf, video)",
    "size": "string (e.g. 2.4 MB)",
    "date": "string",
    "project": "string",
    "author": "string",
    "url": "string"
  }
  ```

### `DELETE /api/assets/:id`
Deletes an asset from the system.
- **Path Parameters:** `id` (string)
- **Response:** 
  ```json
  {
    "success": true
  }
  ```

---

## 11. Timesheets & Billing

### `GET /api/timesheets`
Retrieves a list of all time entries logged by users.
- **Request Parameters:** None
- **Response:**
  ```json
  [
    {
      "id": "string",
      "userId": "string",
      "taskId": "string",
      "duration": 0,
      "date": "string (YYYY-MM-DD)",
      "status": "Pending" | "Billed" | "Non-billable"
    }
  ]
  ```

### `POST /api/timesheets`
Logs a new time entry against a specific task.
- **Request Body:**
  ```json
  {
    "userId": "string",
    "taskId": "string",
    "duration": 0,
    "date": "string (YYYY-MM-DD)",
    "status": "Pending" | "Billed" | "Non-billable"
  }
  ```
- **Response:**
  ```json
  {
    "id": "string",
    "userId": "string",
    "taskId": "string",
    "duration": 0,
    "date": "string (YYYY-MM-DD)",
    "status": "Pending" | "Billed" | "Non-billable"
  }
  ```

