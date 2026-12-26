const allowedFields = ["attendeeName", "eventCode", "attending"];

function validateRegistration(data, isPatch = false) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return "Request body must be a JSON object";
  }

  const keys = Object.keys(data);

  // Reject unknown fields
  for (const key of keys) {
    if (!allowedFields.includes(key)) {
      return `Unknown field: ${key}`;
    }
  }

  // POST requires attendeeName and eventCode
  if (!isPatch) {
    if (!data.attendeeName || !data.eventCode) {
      return "attendeeName and eventCode are required";
    }
  }

  // PATCH must contain at least one field
  if (isPatch && keys.length === 0) {
    return "At least one field is required for update";
  }

  // Validate attendeeName
  if ("attendeeName" in data) {
    if (typeof data.attendeeName !== "string") {
      return "attendeeName must be a string";
    }

    if (
      data.attendeeName.trim().length === 0 ||
      data.attendeeName.length > 60
    ) {
      return "attendeeName must contain 1 to 60 characters";
    }
  }

  // Validate eventCode
  if ("eventCode" in data) {
    if (typeof data.eventCode !== "string") {
      return "eventCode must be a string";
    }

    if (!/^[A-Z0-9]{4,12}$/.test(data.eventCode)) {
      return "eventCode must contain 4 to 12 uppercase letters or numbers";
    }
  }

  // Validate attending
  if ("attending" in data) {
    if (typeof data.attending !== "boolean") {
      return "attending must be a boolean";
    }
  }

  return null;
}

module.exports = { validateRegistration };
