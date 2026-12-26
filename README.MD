# Event Registration REST API

## Description

A REST API built using Node.js and Express.js
for managing event registrations.

## Technologies Used

- Node.js
- Express.js
- UUID
- Curl

## Installation

Clone or download the project.

Install dependencies:

npm install

Start the development server:

npm run dev

Server runs at:

http://localhost:3000

## API Endpoints

| Method | Endpoint           | Description           | Status          |
| ------ | ------------------ | --------------------- | --------------- |
| GET    | /registrations     | Get all registrations | 200             |
| GET    | /registrations/:id | Get one registration  | 200 / 404       |
| POST   | /registrations     | Create registration   | 201 / 400       |
| PATCH  | /registrations/:id | Update registration   | 200 / 400 / 404 |
| DELETE | /registrations/:id | Delete registration   | 204 / 404       |

### POST Example

{
"attendeeName": "Yasmein",
"eventCode": "TECH2026",
"attending": true
}

A successful POST returns 201 Created
and a Location header pointing to the new resource.

## Validation Rules

- attendeeName must be a string.
- attendeeName must contain 1 to 60 characters.
- eventCode must contain 4 to 12 uppercase letters or numbers.
- attending must be a boolean.
- Unknown fields are rejected.
- POST requires attendeeName and eventCode.
- PATCH requires at least one valid field.

## Error Handling

All errors use a consistent JSON structure:

{
"error": {
"code": "VALIDATION_ERROR",
"message": "Description of the error"
}
}

Internal stack traces are not returned to clients.

## Testing

Run:

bash tests/requests.sh

The script tests successful creation, malformed JSON,
invalid field types, unknown fields, missing IDs,
GET, PATCH, and repeated deletion.

## Limitations

### No Persistence

Registrations are stored in an in-memory JavaScript array.

All records are lost when the server stops or restarts.

A database such as MongoDB or PostgreSQL would be
required for permanent storage.

### No Authorization

The API currently does not implement authentication
or authorization.

Anyone who can access the API can create, view,
update, or delete registrations.

Authentication and role-based authorization should
be implemented before production use.

## HTTP Status Codes

- 200: Successful GET or PATCH.
- 201: Resource created.
- 204: Resource deleted successfully.
- 400: Invalid request or malformed JSON.
- 404: Resource or endpoint not found.
- 413: Request body too large.
- 500: Unexpected server error.
