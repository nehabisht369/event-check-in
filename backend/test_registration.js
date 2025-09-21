const axios = require("axios");

const API_BASE_URL = "http://localhost:5001/api";

// Test registration endpoints
async function testRegistration() {
  console.log("🧪 Testing Registration APIs...\n");

  try {
    // Test 1: Register Organizer
    console.log("1. Testing Organizer Registration...");
    const organizerData = {
      name: "Test Organizer",
      email: "test.organizer@example.com",
      password: "password123",
      organization: "Test Organization",
      phone: "+1234567890",
    };

    const organizerResponse = await axios.post(
      `${API_BASE_URL}/register/organizer`,
      organizerData
    );
    console.log(
      "✅ Organizer registered successfully:",
      organizerResponse.data.message
    );
    console.log("   User ID:", organizerResponse.data.organizer.id);
    console.log("   Token received:", !!organizerResponse.data.token);
    console.log("");
  } catch (error) {
    console.log(
      "❌ Organizer registration failed:",
      error.response?.data?.error || error.message
    );
    console.log("");
  }

  try {
    // Test 2: Register Participant
    console.log("2. Testing Participant Registration...");
    const participantData = {
      name: "Test Participant",
      email: "test.participant@example.com",
      password: "password123",
      department: "Engineering",
      phone: "+1234567890",
      position: "Software Engineer",
      organization: "Test Corp",
    };

    const participantResponse = await axios.post(
      `${API_BASE_URL}/register/participant`,
      participantData
    );
    console.log(
      "✅ Participant registered successfully:",
      participantResponse.data.message
    );
    console.log("   User ID:", participantResponse.data.participant.id);
    console.log("   Token received:", !!participantResponse.data.token);
    console.log("");
  } catch (error) {
    console.log(
      "❌ Participant registration failed:",
      error.response?.data?.error || error.message
    );
    console.log("");
  }

  try {
    // Test 3: Unified Registration (Organizer)
    console.log("3. Testing Unified Registration (Organizer)...");
    const unifiedOrganizerData = {
      role: "organizer",
      name: "Unified Organizer",
      email: "unified.organizer@example.com",
      password: "password123",
      organization: "Unified Org",
      phone: "+1234567890",
    };

    const unifiedOrgResponse = await axios.post(
      `${API_BASE_URL}/register/`,
      unifiedOrganizerData
    );
    console.log(
      "✅ Unified organizer registration successful:",
      unifiedOrgResponse.data.message
    );
    console.log("   User ID:", unifiedOrgResponse.data.user.id);
    console.log("   Role:", unifiedOrgResponse.data.user.role);
    console.log("");
  } catch (error) {
    console.log(
      "❌ Unified organizer registration failed:",
      error.response?.data?.error || error.message
    );
    console.log("");
  }

  try {
    // Test 4: Unified Registration (Participant)
    console.log("4. Testing Unified Registration (Participant)...");
    const unifiedParticipantData = {
      role: "participant",
      name: "Unified Participant",
      email: "unified.participant@example.com",
      password: "password123",
      department: "Marketing",
      phone: "+1234567890",
      position: "Marketing Manager",
      organization: "Unified Corp",
    };

    const unifiedPartResponse = await axios.post(
      `${API_BASE_URL}/register/`,
      unifiedParticipantData
    );
    console.log(
      "✅ Unified participant registration successful:",
      unifiedPartResponse.data.message
    );
    console.log("   User ID:", unifiedPartResponse.data.user.id);
    console.log("   Role:", unifiedPartResponse.data.user.role);
    console.log("");
  } catch (error) {
    console.log(
      "❌ Unified participant registration failed:",
      error.response?.data?.error || error.message
    );
    console.log("");
  }

  try {
    // Test 5: Test validation errors
    console.log("5. Testing Validation Errors...");
    const invalidData = {
      role: "invalid_role",
      name: "",
      email: "invalid-email",
      password: "123",
    };

    const validationResponse = await axios.post(
      `${API_BASE_URL}/register/`,
      invalidData
    );
    console.log("❌ Validation should have failed but didn't");
  } catch (error) {
    console.log("✅ Validation correctly failed:", error.response?.data?.error);
    console.log("");
  }

  try {
    // Test 6: Test duplicate email
    console.log("6. Testing Duplicate Email...");
    const duplicateData = {
      role: "organizer",
      name: "Duplicate User",
      email: "test.organizer@example.com", // Same as first test
      password: "password123",
      organization: "Duplicate Org",
    };

    const duplicateResponse = await axios.post(
      `${API_BASE_URL}/register/`,
      duplicateData
    );
    console.log("❌ Duplicate email should have failed but didn't");
  } catch (error) {
    console.log(
      "✅ Duplicate email correctly rejected:",
      error.response?.data?.error
    );
    console.log("");
  }

  console.log("🎉 Registration API testing completed!");
}

// Run the test
testRegistration().catch(console.error);
