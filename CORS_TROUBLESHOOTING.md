# CORS Troubleshooting Guide

## Overview

This guide helps troubleshoot CORS (Cross-Origin Resource Sharing) issues between the frontend and backend of the Event Participation Management System.

## Backend CORS Configuration

### Current Configuration

The backend is configured with the following CORS settings:

```javascript
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      "http://localhost:3000",
      "http://localhost:5173",
      "http://127.0.0.1:3000",
      "http://127.0.0.1:5173",
      process.env.FRONTEND_URL,
    ].filter(Boolean);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log("CORS blocked origin:", origin);
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: [
    "Origin",
    "X-Requested-With",
    "Content-Type",
    "Accept",
    "Authorization",
    "Cache-Control",
    "Pragma",
  ],
  optionsSuccessStatus: 200,
};
```

## Testing CORS Configuration

### 1. Backend CORS Test

Run the backend CORS test script:

```bash
cd backend
node test_cors.js
```

### 2. Frontend CORS Test

1. Start the frontend: `npm run dev`
2. Navigate to `http://localhost:5173/cors-test`
3. Click "Run CORS Tests" to test connectivity

### 3. Manual Testing

Test the CORS endpoints directly:

```bash
# Test health endpoint
curl -H "Origin: http://localhost:5173" http://localhost:5001/api/health

# Test CORS endpoint
curl -H "Origin: http://localhost:5173" http://localhost:5001/api/cors-test

# Test registration endpoint
curl -X POST \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:5173" \
  -d '{"role":"organizer","name":"Test","email":"test@example.com","password":"password123","organization":"Test Org"}' \
  http://localhost:5001/api/register/
```

## Common CORS Issues and Solutions

### Issue 1: "Access to fetch at 'http://localhost:5001/api/...' from origin 'http://localhost:5173' has been blocked by CORS policy"

**Solution:**

- Ensure the backend server is running on port 5001
- Check that the frontend origin is in the allowed origins list
- Verify the CORS configuration is properly loaded

### Issue 2: "Response to preflight request doesn't pass access control check"

**Solution:**

- Ensure OPTIONS requests are handled properly
- Check that all required headers are in the allowedHeaders list
- Verify the methods array includes all HTTP methods being used

### Issue 3: "Credentials flag is true, but the 'Access-Control-Allow-Credentials' header is not set"

**Solution:**

- Ensure `credentials: true` is set in the CORS configuration
- Check that the frontend is sending requests with `credentials: 'include'`

### Issue 4: "Request header field authorization is not allowed by Access-Control-Allow-Headers"

**Solution:**

- Add 'Authorization' to the allowedHeaders array
- Ensure the frontend is sending the Authorization header correctly

## Environment Variables

### Backend (.env)

```env
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
PORT=5001
```

### Frontend (.env)

```env
VITE_API_BASE_URL=http://localhost:5001/api
```

## Debugging Steps

1. **Check Server Logs**

   - Look for CORS-related error messages in the backend console
   - Check for "CORS blocked origin" messages

2. **Browser Developer Tools**

   - Open Network tab
   - Look for failed requests with CORS errors
   - Check the request headers and response headers

3. **Test Individual Endpoints**

   - Use curl or Postman to test endpoints directly
   - Verify each endpoint works without CORS issues

4. **Check Origin Headers**
   - Ensure the frontend is sending the correct Origin header
   - Verify the origin matches one of the allowed origins

## CORS Test Endpoints

### Health Check

- **URL:** `GET /api/health`
- **Purpose:** Basic connectivity test
- **Expected Response:** 200 OK with success message

### CORS Test

- **URL:** `GET /api/cors-test`
- **Purpose:** CORS configuration test
- **Expected Response:** 200 OK with origin information

### Registration Test

- **URL:** `POST /api/register/`
- **Purpose:** Test POST request with CORS
- **Expected Response:** 201 Created or 400 Bad Request (for validation)

## Production CORS Configuration

For production, update the CORS configuration:

```javascript
const corsOptions = {
  origin: [
    "https://your-frontend-domain.com",
    "https://www.your-frontend-domain.com",
  ],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: [
    "Origin",
    "X-Requested-With",
    "Content-Type",
    "Accept",
    "Authorization",
    "Cache-Control",
    "Pragma",
  ],
  optionsSuccessStatus: 200,
};
```

## Quick Fixes

### If CORS is completely broken:

1. Restart the backend server
2. Clear browser cache
3. Check that both servers are running on correct ports
4. Verify the CORS configuration is loaded

### If specific requests fail:

1. Check the request method is allowed
2. Verify all headers are in the allowedHeaders list
3. Ensure the origin is in the allowed origins list
4. Check that credentials are properly configured

## Support

If CORS issues persist:

1. Check the browser console for detailed error messages
2. Run the CORS test scripts
3. Verify the backend server is running and accessible
4. Check the network tab for failed requests
