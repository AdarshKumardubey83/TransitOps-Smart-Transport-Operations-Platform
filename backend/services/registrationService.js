const HTTP_STATUS = require("../constants/httpStatus");
const ApiError = require("../utils/ApiError");
const env = require("../config/env");
const { query } = require("../database/mysql");
const { createUser } = require("./userService");
const {
  createPendingRegistration,
  getPendingRegistration,
  consumePendingRegistration,
  incrementAttempts,
  isExpired,
  normalizeEmail,
} = require("./registrationOtpStore");
const { sendEmail } = require("../utils/emailSender");

const ensureEmailAvailable = async (email) => {
  const rows = await query("SELECT id FROM users WHERE email = ? LIMIT 1", [
    normalizeEmail(email),
  ]);

  if (rows.length > 0) {
    throw new ApiError(HTTP_STATUS.CONFLICT, "Email address is already in use");
  }
};

const sendRegistrationOtpEmail = async (email, otp) => {
  if (!env.emailHost) {
    if (env.nodeEnv === "production") {
      throw new ApiError(
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        "Email service is not configured.",
      );
    }

    console.info(`[DEV OTP] registration OTP for ${email}: ${otp}`);
    return;
  }

  const subject = "Your TransitOps registration code";
  const text = `Your registration code is ${otp}. It expires in 10 minutes.`;
  const html = `<p>Your registration code is <strong>${otp}</strong>.</p><p>It expires in 10 minutes.</p>`;

  await sendEmail({ to: email, subject, text, html });
};

const requestRegistrationOtp = async (payload) => {
  await ensureEmailAvailable(payload.email);

  const otp = createPendingRegistration(payload);

  try {
    await sendRegistrationOtpEmail(payload.email, otp);
  } catch (error) {
    consumePendingRegistration(payload.email);
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      "Unable to send OTP email. Please try again later.",
    );
  }

  const response = {
    message: "OTP generated. Check your email to continue.",
  };

  if (env.nodeEnv !== "production" && !env.emailHost) {
    response.otp = otp;
  }

  return response;
};

const verifyRegistrationOtp = async ({ email, otp }) => {
  const pending = getPendingRegistration(email);

  if (!pending || isExpired(pending)) {
    consumePendingRegistration(email);
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      "OTP has expired. Please request a new one.",
    );
  }

  if (String(pending.otp) !== String(otp).trim()) {
    const attempts = incrementAttempts(email);

    if (attempts >= 5) {
      consumePendingRegistration(email);
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        "Too many invalid attempts. Please request a new OTP.",
      );
    }

    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid OTP");
  }

  const completed = consumePendingRegistration(email);
  const user = await createUser(completed.payload);

  return {
    message: "Account verified and created successfully",
    user,
  };
};

module.exports = {
  requestRegistrationOtp,
  verifyRegistrationOtp,
};
