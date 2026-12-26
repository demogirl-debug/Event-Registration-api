
#!/bin/bash

BASE="http://localhost:3000"
BODY=$(mktemp)
HEADERS=$(mktemp)

trap 'rm -f "$BODY" "$HEADERS"' EXIT

PASS=0
FAIL=0

test_request() {
    NAME="$1"
    METHOD="$2"
    URL="$3"
    DATA="$4"
    EXPECTED_STATUS="$5"
    EXPECTED_TEXT="$6"

    if [ "$METHOD" = "GET" ] || [ "$METHOD" = "DELETE" ]; then
        STATUS=$(curl -sS -X "$METHOD" \
            -D "$HEADERS" -o "$BODY" \
            -w "%{http_code}" "$URL")
    else
        STATUS=$(curl -sS -X "$METHOD" \
            -H "Content-Type: application/json" \
            -d "$DATA" \
            -D "$HEADERS" -o "$BODY" \
            -w "%{http_code}" "$URL")
    fi

    if [ "$STATUS" = "$EXPECTED_STATUS" ]; then
        if [ -z "$EXPECTED_TEXT" ] ||
           grep -Fq "$EXPECTED_TEXT" "$BODY"; then
            echo "PASS: $NAME (HTTP $STATUS)"
            PASS=$((PASS + 1))
        else
            echo "FAIL: $NAME - Response body mismatch"
            cat "$BODY"
            FAIL=$((FAIL + 1))
        fi
    else
        echo "FAIL: $NAME - Expected $EXPECTED_STATUS, got $STATUS"
        cat "$BODY"
        FAIL=$((FAIL + 1))
    fi
}

echo "Starting API tests..."

# 1. Valid creation
test_request "Valid POST" POST \
    "$BASE/registrations" \
    '{"attendeeName":"Yasmein","eventCode":"TECH2026","attending":true}' \
    201 '"attendeeName":"Yasmein"'

# Extract generated ID
ID=$(node -e '
const fs = require("fs");
const data = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
process.stdout.write(data.id);
' "$BODY")

# Check Location header
if grep -qi "Location: /registrations/$ID" "$HEADERS"; then
    echo "PASS: Location header"
    PASS=$((PASS + 1))
else
    echo "FAIL: Location header missing or incorrect"
    FAIL=$((FAIL + 1))
fi

# 2. Malformed JSON
test_request "Invalid JSON" POST \
    "$BASE/registrations" \
    '{"attendeeName":' \
    400 '"code":"INVALID_JSON"'

# 3. Wrong field type
test_request "Wrong field type" POST \
    "$BASE/registrations" \
    '{"attendeeName":123,"eventCode":"TECH2026"}' \
    400 '"code":"VALIDATION_ERROR"'

# 4. Unknown field
test_request "Unknown field" POST \
    "$BASE/registrations" \
    '{"attendeeName":"Test","eventCode":"TECH2026","age":20}' \
    400 '"code":"VALIDATION_ERROR"'

# 5. Missing registration ID
test_request "Missing ID" GET \
    "$BASE/registrations/nonexistent-id" \
    "" 404 '"code":"NOT_FOUND"'

# 6. Get collection
test_request "GET collection" GET \
    "$BASE/registrations" \
    "" 200 '"count":'

# 7. Get detail
test_request "GET detail" GET \
    "$BASE/registrations/$ID" \
    "" 200 '"attendeeName":"Yasmein"'

# 8. PATCH update
test_request "PATCH update" PATCH \
    "$BASE/registrations/$ID" \
    '{"attending":false}' \
    200 '"attending":false'

# 9. First deletion
test_request "First DELETE" DELETE \
    "$BASE/registrations/$ID" \
    "" 204 ""

# 10. Repeated deletion
test_request "Repeated DELETE" DELETE \
    "$BASE/registrations/$ID" \
    "" 404 '"code":"NOT_FOUND"'

echo "--------------------------"
echo "Tests passed: $PASS"
echo "Tests failed: $FAIL"
echo "--------------------------"

if [ "$FAIL" -ne 0 ]; then
    exit 1
fi