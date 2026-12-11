import mongoose from "mongoose";

// Validate a real calendar date in YYYY-MM-DD format
function isValidDate(value) {
  if (typeof value !== "string") {
    return false;
  }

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

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: 100,
    },

    role: {
      type: String,
      required: [true, "Job role is required"],
      trim: true,
      maxlength: 100,
    },

    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
      maxlength: 100,
    },

    status: {
      type: String,
      required: true,
      enum: ["Applied", "Interview", "Selected", "Rejected"],
      default: "Applied",
    },

    date: {
      type: String,
      required: [true, "Application date is required"],
      validate: {
        validator: isValidDate,
        message: "Please enter a valid date in YYYY-MM-DD format",
      },
    },
  },
  {
    timestamps: true,
  }
);

const Application = mongoose.model(
  "Application",
  applicationSchema
);

export default Application;
