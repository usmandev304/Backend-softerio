import nodemailer from 'nodemailer';

export interface EmailConfig {
  service: string;
  host?: string;
  port?: number;
  secure?: boolean;
  user: string;
  pass: string;
}

export function getEmailConfig(): EmailConfig {
  return {
    service: process.env.EMAIL_SERVICE || 'gmail',
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT ? parseInt(process.env.EMAIL_PORT) : 587,
    secure: process.env.EMAIL_SECURE === 'true',
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || '',
  };
}

export function createTransporter() {
  const config = getEmailConfig();
  
  if (config.service === 'gmail') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: config.user,
        pass: config.pass,
      },
    });
  }
  
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });
}

export const CONTACT_EMAIL = process.env.CONTACT_EMAIL || 'softerio.org@gmail.com';
export const COMPANY_NAME = process.env.COMPANY_NAME || 'Softerio Solutions';

