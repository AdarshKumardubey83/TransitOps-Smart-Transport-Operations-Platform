const pendingRegistrations = new Map();

const OTP_TTL_MS = 10 * 60 * 1000;

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

const createOtp = () => String(Math.floor(100000 + Math.random() * 900000));

const createPendingRegistration = (payload) => {
  const email = normalizeEmail(payload.email);
  const otp = createOtp();

  pendingRegistrations.set(email, {
    payload: {
      ...payload,
      email,
      phone: payload.phone || null
    },
    otp,
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0
  });

  return otp;
};

const getPendingRegistration = (email) => pendingRegistrations.get(normalizeEmail(email));

const consumePendingRegistration = (email) => {
  const normalizedEmail = normalizeEmail(email);
  const entry = pendingRegistrations.get(normalizedEmail);

  if (!entry) {
    return null;
  }

  pendingRegistrations.delete(normalizedEmail);
  return entry;
};

const incrementAttempts = (email) => {
  const entry = getPendingRegistration(email);
  if (!entry) {
    return null;
  }

  entry.attempts += 1;
  return entry.attempts;
};

const isExpired = (entry) => !entry || Date.now() > entry.expiresAt;

module.exports = {
  createPendingRegistration,
  getPendingRegistration,
  consumePendingRegistration,
  incrementAttempts,
  isExpired,
  normalizeEmail
};