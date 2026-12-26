const express = require("express");
const { v4: uuidv4 } = require("uuid");

const { validateRegistration } = require("./validation/registrationValidation");

const errorHandler = require("./middleware/errorHandler");

const app = express();
const PORT = 3000;

// Temporary in-memory storage
let registrations = [];

// Middleware
app.use(express.json({ limit: "10kb" }));

// GET: Collection - Get all registrations
app.get("/registrations", (req, res) => {
  res.status(200).json({
    count: registrations.length,
    data: registrations,
  });
});

// GET: Detail - Get registration by ID
app.get("/registrations/:id", (req, res) => {
  const registration = registrations.find((item) => item.id === req.params.id);

  if (!registration) {
    return res.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: "Registration not found",
      },
    });
  }

  res.status(200).json(registration);
});

// POST: Create a registration
app.post("/registrations", (req, res) => {
  const validationError = validateRegistration(req.body);

  if (validationError) {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: validationError,
      },
    });
  }

  const newRegistration = {
    id: uuidv4(),
    attendeeName: req.body.attendeeName.trim(),
    eventCode: req.body.eventCode,
    attending: req.body.attending ?? false,
  };

  registrations.push(newRegistration);

  res
    .status(201)
    .location(`/registrations/${newRegistration.id}`)
    .json(newRegistration);
});

// PATCH: Update an existing registration
app.patch("/registrations/:id", (req, res) => {
  const registration = registrations.find((item) => item.id === req.params.id);

  if (!registration) {
    return res.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: "Registration not found",
      },
    });
  }

  const validationError = validateRegistration(req.body, true);

  if (validationError) {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: validationError,
      },
    });
  }

  if ("attendeeName" in req.body) {
    registration.attendeeName = req.body.attendeeName.trim();
  }

  if ("eventCode" in req.body) {
    registration.eventCode = req.body.eventCode;
  }

  if ("attending" in req.body) {
    registration.attending = req.body.attending;
  }

  res.status(200).json(registration);
});

// DELETE: Delete a registration
app.delete("/registrations/:id", (req, res) => {
  const index = registrations.findIndex((item) => item.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: "Registration not found",
      },
    });
  }

  registrations.splice(index, 1);

  res.status(204).end();
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    error: {
      code: "ROUTE_NOT_FOUND",
      message: "API endpoint not found",
    },
  });
});

// Central error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
