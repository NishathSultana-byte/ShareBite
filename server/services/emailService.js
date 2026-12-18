
const { Resend } = require('resend')

const resend = new Resend(process.env.RESEND_API_KEY)

const sendVerificationEmail = async (email, otp) => {
  const { data, error } = await resend.emails.send({
    from: 'ShareBite <onboarding@resend.dev>',
    to: [email],
    subject: 'Verify your ShareBite account',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Welcome to ShareBite!</h2>
        <p>Use the verification code below to verify your email address:</p>
        <h1 style="letter-spacing: 8px;">${otp}</h1>
        <p>This code expires in 10 minutes.</p>
        <p>If you did not create this account, please ignore this email.</p>
      </div>
    `,
  })

  if (error) {
    throw new Error(error.message)
  }

  return data
}

module.exports = sendVerificationEmail