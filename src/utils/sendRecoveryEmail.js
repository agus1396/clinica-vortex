import nodemailer from "nodemailer";

const sendRecoveryEmail = async (email, token) => {
  try {
    // 1. Creamos el transporter (objeto que gestiona la conexión con el servidor SMTP) con los datos del Gmail corporativo
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // 2. Armamos el link con el token incrustado
    const recoveryLink = `http://localhost:3000/auth/reset-password?token=${token}`;

    // 3. Configuramos el mensaje
    const mailOptions = {
      from: `"Clínica Vortex" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Recuperación de contraseña",
      html: `
        <h3>Solicitud de recuperación de contraseña</h3>
        <p>Haz click en el siguiente enlace para restablecer tu contraseña:</p>
        <a href="${recoveryLink}">${recoveryLink}</a>
        <p>Si no solicitaste este cambio, puedes ignorar este mensaje.</p>
      `,
    };

    // 4. Enviamos el correo
    await transporter.sendMail(mailOptions);
    console.log(`✅ Email de recuperación enviado a ${email}`);
  } catch (error) {
    console.error(
      "❌ Error al enviar el email de recuperación:",
      error.message
    );
    throw new Error("No se pudo enviar el correo de recuperación");
  }
};

export default sendRecoveryEmail;
