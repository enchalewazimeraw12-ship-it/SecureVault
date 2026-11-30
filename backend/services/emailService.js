import dns from 'node:dns';
import nodemailer from 'nodemailer';

dns.setDefaultResultOrder('ipv4first');

export async function sendOtpEmail(email, otp) {
  const user = process.env.EMAIL_USER?.trim();
  const pass = process.env.EMAIL_PASS?.trim();

  if (!user || !pass) {
    const warning = 'Email credentials are not configured.';
    console.warn(`[Password reset] ${warning} OTP for ${email}: ${otp} (valid for 10 minutes)`);
    return { sentVia: 'console', warning };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      family: 4,
      dnsTimeout: 10000,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: user,
      to: email,
      subject: 'Your SecureVault password reset code',
      text: `Your SecureVault password reset code is ${otp}. It is valid for 10 minutes. If you did not request this, you can ignore this email.`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#0f172a">
          <h1 style="font-size:22px">Reset your SecureVault password</h1>
          <p>Use this six-digit code to reset your password:</p>
          <p style="font-size:30px;font-weight:700;letter-spacing:8px;color:#0284c7">${otp}</p>
          <p>This code is valid for 10 minutes. If you did not request a reset, you can ignore this email.</p>
        </div>
      `,
    });
    return { sentVia: 'email' };
  } catch (error) {
    const warning = error instanceof Error ? error.message : String(error);
    console.warn(`[Password reset] Email delivery failed: ${warning}. OTP for ${email}: ${otp} (valid for 10 minutes)`);
    return { sentVia: 'console', warning };
  }
}
