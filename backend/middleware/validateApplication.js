const allowedFields = [
  "company",
  "role",
  "location",
  "status",
  "date",
];

const allowedStatuses = [
  "Applied",
  "Interview",
  "Selected",
  "Rejected",
];

function isValidDate(value) {
  if (typeof value !== "string") return false;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);

  if (year < 1900 || month < 1 || month > 12 || day < 1) {
    return false;
  }

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export const validateApplication = ({ partial = false } = {}) => {
  return (req, res, next) => {
    const body = req.body;

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return res.status(400).json({
        success: false,
        message: "Request body must be a JSON object",
      });
    }

    const unknownFields = Object.keys(body).filter(
      (field) => !allowedFields.includes(field)
    );

    if (unknownFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Unsupported fields provided",
        fields: unknownFields,
      });
    }

    const fields = Object.keys(body);

    if (fields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one field must be provided",
      });
    }

    const errors = [];

    const textFields = ["company", "role", "location"];

    for (const field of textFields) {
      if (body[field] === undefined) {
        if (!partial) {
          errors.push(`${field} is required`);
        }
        continue;
      }

      if (typeof body[field] !== "string") {
        errors.push(`${field} must be text`);
        continue;
      }

      body[field] = body[field].trim();

      if (!body[field]) {
        errors.push(`${field} cannot be empty`);
      } else if (body[field].length > 100) {
        errors.push(`${field} cannot exceed 100 characters`);
      }
    }

    if (body.status === undefined) {
      if (!partial) {
        errors.push("status is required");
      }
    } else if (
      typeof body.status !== "string" ||
      !allowedStatuses.includes(body.status)
    ) {
      errors.push("Invalid application status");
    }

    if (body.date === undefined) {
      if (!partial) {
        errors.push("date is required");
      }
    } else if (!isValidDate(body.date)) {
      errors.push("Please provide a real date in YYYY-MM-DD format");
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Application validation failed",
        errors,
      });
    }

    next();
  };
};
