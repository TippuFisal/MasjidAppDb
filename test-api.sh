#!/bin/bash

# Test script for Masjid Member Registration API

BASE_URL="http://localhost:5000/api"

echo "🚀 Testing Masjid Member Registration API"
echo "============================================"

# Test 1: Health Check
echo "1. Testing Health Check..."
curl -X GET "$BASE_URL/health" | jq '.'
echo -e "\n"

# Test 2: Create a new member
echo "2. Creating a new member..."
MEMBER_DATA='{
  "headOfFamily": "Husband",
  "fullName": "Ahmed Ali Khan",
  "phoneNumber": "9876543210",
  "alternateNumber": "9876543211",
  "emailId": "ahmed@example.com",
  "dateOfBirth": "1985-06-15",
  "caste": "Dakni",
  "aadharNumber": "234567891234",
  "qualification": "Bachelor Degree",
  "occupationType": "Working",
  "occupationDetails": "Software Developer",
  "companyName": "Tech Solutions Ltd",
  "monthlyIncome": "50000",
  "houseType": "OwnHouse",
  "address": "123 Main Street, Hyderabad, Telangana 500001",
  "father": {"name": "Ali Khan", "status": "Alive"},
  "mother": {"name": "Fatima Khan", "status": "Alive"},
  "wives": [{"name": "Ayesha Khan", "dateOfBirth": "1990-03-20", "marriageDate": "2010-05-15", "caste": "Dakni", "maritalStatus": "Present"}],
  "children": [{"name": "Omar Khan", "gender": "Male", "dateOfBirth": "2015-08-10", "marriageStatus": "Single"}],
  "remarks": "Active community member"
}'

MEMBER_ID=$(curl -s -X POST "$BASE_URL/members" \
  -H "Content-Type: application/json" \
  -d "$MEMBER_DATA" | jq -r '.data._id')

echo "Created member with ID: $MEMBER_ID"
echo -e "\n"

# Test 3: Get all members
echo "3. Getting all members..."
curl -X GET "$BASE_URL/members?page=1&limit=10" | jq '.'
echo -e "\n"

# Test 4: Get member by ID
echo "4. Getting member by ID..."
curl -X GET "$BASE_URL/members/$MEMBER_ID" | jq '.'
echo -e "\n"

# Test 5: Update member
echo "5. Updating member..."
UPDATE_DATA='{
  "fullName": "Ahmed Ali Khan Updated",
  "monthlyIncome": "60000"
}'

curl -X PUT "$BASE_URL/members/$MEMBER_ID" \
  -H "Content-Type: application/json" \
  -d "$UPDATE_DATA" | jq '.'
echo -e "\n"

# Test 6: Search members
echo "6. Searching members..."
curl -X GET "$BASE_URL/members?search=Ahmed" | jq '.'
echo -e "\n"

# Test 7: Filter by caste
echo "7. Filtering by caste..."
curl -X GET "$BASE_URL/members?caste=Dakni" | jq '.'
echo -e "\n"

# Test 8: Get statistics
echo "8. Getting statistics..."
curl -X GET "$BASE_URL/members/stats" | jq '.'
echo -e "\n"

# Test 9: Get member count
echo "9. Getting member count..."
curl -X GET "$BASE_URL/members/count" | jq '.'
echo -e "\n"

echo "✅ API Testing Complete!"
