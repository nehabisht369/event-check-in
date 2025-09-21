const axios = require("axios");

const API_BASE_URL = "http://localhost:5001/api";

// Test CORS configuration
async function testCORS() {
  console.log("🧪 Testing CORS Configuration...\n");

  try {
    // Test 1: Health check
    console.log("1. Testing Health Check...");
    const healthResponse = await axios.get(`${API_BASE_URL}/health`);
    console.log("✅ Health check successful:", healthResponse.data.message);
    console.log("");
  } catch (error) {
    console.log("❌ Health check failed:", error.message);
    console.log("");
  }

  try {
    // Test 2: CORS test endpoint
    console.log("2. Testing CORS Test Endpoint...");
    const corsResponse = await axios.get(`${API_BASE_URL}/cors-test`);
    console.log("✅ CORS test successful:", corsResponse.data.message);
    console.log("   Origin detected:", corsResponse.data.origin);
    console.log("");
  } catch (error) {
    console.log("❌ CORS test failed:", error.message);
    console.log("");
  }

  try {
    // Test 3: Registration endpoint (POST request)
    console.log("3. Testing Registration Endpoint (POST)...");
    const registrationData = {
      role: "organizer",
      name: "CORS Test User",
      email: "cors.test@example.com",
      password: "password123",
      organization: "CORS Test Org",
    };

    const registrationResponse = await axios.post(
      `${API_BASE_URL}/register/`,
      registrationData
    );
    console.log(
      "✅ Registration successful:",
      registrationResponse.data.message
    );
    console.log("");
  } catch (error) {
    if (
      error.response?.status === 400 &&
      error.response?.data?.error?.includes("already exists")
    ) {
      console.log(
        "✅ Registration endpoint accessible (duplicate email expected)"
      );
    } else {
      console.log(
        "❌ Registration failed:",
        error.response?.data?.error || error.message
      );
    }
    console.log("");
  }

  try {
    // Test 4: Test with different origin header
    console.log("4. Testing with Custom Origin Header...");
    const customOriginResponse = await axios.get(`${API_BASE_URL}/cors-test`, {
      headers: {
        Origin: "http://localhost:5173",
      },
    });
    console.log(
      "✅ Custom origin test successful:",
      customOriginResponse.data.message
    );
    console.log("   Origin detected:", customOriginResponse.data.origin);
    console.log("");
  } catch (error) {
    console.log("❌ Custom origin test failed:", error.message);
    console.log("");
  }

  console.log("🎉 CORS testing completed!");
  console.log("\n📝 CORS Configuration Summary:");
  console.log(
    "   - Allowed Origins: http://localhost:3000, http://localhost:5173, http://127.0.0.1:3000, http://127.0.0.1:5173"
  );
  console.log("   - Credentials: true");
  console.log("   - Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS");
  console.log(
    "   - Headers: Origin, X-Requested-With, Content-Type, Accept, Authorization, Cache-Control, Pragma"
  );
}

// Run the test
testCORS().catch(console.error);
