import nodemailer from 'nodemailer';
import sendgridTransport from 'nodemailer-sendgrid-transport';
import mailgunTransport from 'nodemailer-mailgun-transport';

/**
 * tenant.smtp config example:
 * {
 *   type: "gmail" | "sendgrid" | "mailgun",
 *   host, port, user, pass, apiKey, domain
 * }
 */
export function createTransport(smtpConfig) {
  if (!smtpConfig || !smtpConfig.type) {
    throw new Error('SMTP config missing or invalid');
  }

  switch (smtpConfig.type) {
    case 'gmail':
      return nodemailer.createTransport({
        host: smtpConfig.host,
        port: smtpConfig.port,
        secure: smtpConfig.port === 465,
        auth: {
          user: smtpConfig.user,
          pass: smtpConfig.pass,
        },
      });

    case 'sendgrid':
      return nodemailer.createTransport(
        sendgridTransport({
          auth: { api_key: smtpConfig.apiKey },
        })
      );

    case 'mailgun':
      return nodemailer.createTransport(
        mailgunTransport({
          auth: {
            api_key: smtpConfig.apiKey,
            domain: smtpConfig.domain,
          },
        })
      );

    default:
      throw new Error('Unsupported SMTP type');
  }
}
