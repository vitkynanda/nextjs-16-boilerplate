import nodemailer from "nodemailer";

// Konfigurasi transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587"),
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export const sendEmail = async (payload: {
  to: string;
  subject: string;
  text: string;
}) => {
  try {
    const info = await transporter.sendMail({
      from: `"Test Better Auth" <${
        process.env.SMTP_FROM || process.env.SMTP_USER
      }>`,
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
      html: `<p>${payload.text}</p>`, // optional: HTML version
    });

    console.log("Email sent successfully:", info.messageId);
    return true;
  } catch (error: any) {
    console.error("Error sending email:", error);
    return false;
  }
};
