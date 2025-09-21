# Event Participation Management System - API Documentation

## Registration Endpoints

### 1. Unified Registration (Recommended)

**POST** `/api/register/`

Register a user with a specific role (organizer or participant).

**Request Body:**

```json
{
  "role": "organizer" | "participant",
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "organization": "Tech Corp", // Required for organizers
  "phone": "+1234567890",
  "department": "Engineering", // Required for participants
  "position": "Software Engineer" // Optional for participants
}
```

**Response (Success - 201):**

```json
{
  "success": true,
  "message": "Organizer registered successfully",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "organizer",
    "organization": "Tech Corp",
    "phone": "+1234567890",
    "status": "active"
  }
}
```

**Response (Error - 400):**

```json
{
  "success": false,
  "error": "Role, name, email, and password are required"
}
```

### 2. Organizer Registration

**POST** `/api/register/organizer`

Register specifically as an organizer.

**Request Body:**

```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "password123",
  "organization": "Event Management Co.",
  "phone": "+1234567890"
}
```

**Response (Success - 201):**

```json
{
  "success": true,
  "message": "Organizer registered successfully",
  "token": "jwt_token_here",
  "organizer": {
    "id": "organizer_id",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "role": "organizer",
    "organization": "Event Management Co.",
    "phone": "+1234567890",
    "status": "active"
  }
}
```

### 3. Participant Registration

**POST** `/api/register/participant`

Register specifically as a participant.

**Request Body:**

```json
{
  "name": "Bob Johnson",
  "email": "bob@example.com",
  "password": "password123",
  "department": "Marketing",
  "phone": "+1234567890",
  "position": "Marketing Manager",
  "organization": "Marketing Corp"
}
```

**Response (Success - 201):**

```json
{
  "success": true,
  "message": "Participant registered successfully",
  "token": "jwt_token_here",
  "participant": {
    "id": "participant_id",
    "name": "Bob Johnson",
    "email": "bob@example.com",
    "department": "Marketing",
    "phone": "+1234567890",
    "position": "Marketing Manager",
    "organization": "Marketing Corp",
    "role": "participant",
    "status": "active"
  }
}
```

### 4. Registration Statistics

**GET** `/api/register/stats`

Get registration statistics (Protected - Organizer/Admin only).

**Headers:**

```
Authorization: Bearer <jwt_token>
```

**Response (Success - 200):**

```json
{
  "success": true,
  "statistics": {
    "organizers": {
      "total": 25,
      "active": 23,
      "recent": 5
    },
    "participants": {
      "total": 150,
      "active": 145,
      "recent": 20
    },
    "totalUsers": 175,
    "lastUpdated": "2024-01-15T10:30:00.000Z"
  }
}
```

## Authentication Endpoints

### 1. Organizer Login

**POST** `/api/auth/login`

**Request Body:**

```json
{
  "email": "organizer@event.com",
  "password": "password123"
}
```

### 2. Participant Login

**POST** `/api/participants/login`

**Request Body:**

```json
{
  "email": "participant@event.com",
  "password": "password123"
}
```

## Event Management Endpoints

### 1. Create Event

**POST** `/api/events/`

**Headers:**

```
Authorization: Bearer <jwt_token>
```

**Request Body:**

```json
{
  "name": "Tech Conference 2024",
  "description": "Annual technology conference",
  "date": "2024-06-15T09:00:00.000Z",
  "location": "Convention Center",
  "maxAttendees": 500,
  "eventType": "conference",
  "category": "Technology"
}
```

### 2. Get All Events

**GET** `/api/events/`

**Query Parameters:**

- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status
- `eventType` (optional): Filter by event type

### 3. Get Event by ID

**GET** `/api/events/:id`

## Attendee Management Endpoints

### 1. Register Attendee

**POST** `/api/attendees/register`

**Headers:**

```
Authorization: Bearer <jwt_token>
```

**Request Body:**

```json
{
  "name": "Alice Brown",
  "email": "alice@example.com",
  "department": "Engineering",
  "phone": "+1234567890",
  "position": "Software Engineer",
  "organization": "Tech Corp",
  "eventId": "event_id_here",
  "notes": "VIP attendee"
}
```

### 2. Check-in Attendee

**POST** `/api/attendees/checkin`

**Request Body:**

```json
{
  "qrCodeData": "qr_code_data_here"
}
```

OR

```json
{
  "email": "alice@example.com",
  "eventId": "event_id_here"
}
```

### 3. Get Attendee Statistics

**GET** `/api/attendees/stats`

**Headers:**

```
Authorization: Bearer <jwt_token>
```

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": "Error message",
  "details": "Detailed error information (optional)"
}
```

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Validation Rules

### Email

- Must be a valid email format
- Must be unique across all user types

### Password

- Minimum 6 characters
- Will be hashed before storage

### Required Fields by Role

**Organizer:**

- name, email, password, organization

**Participant:**

- name, email, password, department

**Attendee:**

- name, email, department, eventId

## Demo Credentials

**Organizer:**

- Email: `organizer@event.com`
- Password: `password123`

**Participant:**

- Email: `participant@event.com`
- Password: `password123`
