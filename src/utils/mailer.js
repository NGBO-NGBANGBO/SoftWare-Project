const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.SMTP_HOST) return null;

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  return transporter;
}

// Envoie une notification email lors d'une nouvelle soumission du formulaire de contact.
// Si le SMTP n'est pas configuré, on log un avertissement mais on ne bloque rien :
// le message reste enregistré en base dans tous les cas.
async function sendContactNotification(message) {
  const t = getTransporter();
  if (!t) {
    console.warn('[mailer] SMTP non configuré — email non envoyé (message conservé en base).');
    return;
  }

  await t.sendMail({
    from: process.env.MAIL_FROM,
    to: process.env.MAIL_TO,
    replyTo: message.email,
    subject: `Nouveau message — ${message.service || 'Contact site'}`,
    text: [
      `Nom : ${message.name}`,
      `Email : ${message.email}`,
      `Organisation : ${message.organisation || '-'}`,
      `Service concerné : ${message.service || '-'}`,
      '',
      message.content,
    ].join('\n'),
  });
}

module.exports = { sendContactNotification };
