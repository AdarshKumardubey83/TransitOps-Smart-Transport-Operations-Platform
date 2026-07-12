const nodemailer = require("nodemailer");
const env = require("../config/env");

let transporter;

const getTransporter = () => {
  if (transporter) {
    return transporter;
  }

  if (!env.emailHost) {
    throw new Error("Email host is not configured.");
  }

  transporter = nodemailer.createTransport({
    host: env.emailHost,
    port: env.emailPort,
    secure: env.emailSecure,
    auth: env.emailUser
      ? {
          user: env.emailUser,
          pass: env.emailPassword,
        }
      : undefined,
  });

  return transporter;
};

const sendEmail = async ({ to, subject, text, html, from }) => {
  const transporter = getTransporter();

  const message = {
    from: from || env.emailFrom,
    to,
    subject,
    text,
    html,
  };

  const info = await transporter.sendMail(message);

  return info;
};

module.exports = {
  sendEmail,
};
