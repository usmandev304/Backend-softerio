import { createTransporter, CONTACT_EMAIL, COMPANY_NAME } from '../config/email';

interface ContactFormData {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export async function sendContactEmail(data: ContactFormData): Promise<void> {
  const transporter = createTransporter();

  // Send notification to admin
  const adminMailOptions = {
    from: process.env.EMAIL_USER,
    to: CONTACT_EMAIL,
    subject: `New Contact Form: ${data.subject || 'No Subject'}`,
    html: getAdminEmailTemplate(data),
  };

  await transporter.sendMail(adminMailOptions);

  // Send auto-reply to user
  const autoReplyOptions = {
    from: process.env.EMAIL_USER,
    to: data.email,
    subject: `Thank you for contacting ${COMPANY_NAME}`,
    html: getAutoReplyTemplate(data),
  };

  await transporter.sendMail(autoReplyOptions);
}

function getAdminEmailTemplate(data: ContactFormData): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #14b8a6 0%, #0891b2 100%); padding: 30px; text-align: center;">
        <h1 style="color: white; margin: 0;">${COMPANY_NAME}</h1>
        <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">New Contact Form Submission</p>
      </div>
      
      <div style="padding: 30px; background: white;">
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #333; margin-top: 0;">Contact Details:</h3>
          <p><strong>Name:</strong> ${data.name}</p>
          <p><strong>Email:</strong> ${data.email}</p>
          <p><strong>Subject:</strong> ${data.subject || 'No Subject'}</p>
          <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
        </div>
        
        <div style="background: #fff; padding: 20px; border-left: 4px solid #14b8a6; margin: 20px 0;">
          <h3 style="color: #333; margin-top: 0;">Message:</h3>
          <p style="line-height: 1.6; color: #555;">${data.message}</p>
        </div>
        
        <div style="text-align: center; margin-top: 30px;">
          <a href="mailto:${data.email}" style="background: #14b8a6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 25px; font-weight: bold;">
            Reply to ${data.name}
          </a>
        </div>
      </div>
    </div>
  `;
}

function getAutoReplyTemplate(data: ContactFormData): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #14b8a6 0%, #0891b2 100%); padding: 30px; text-align: center;">
        <h1 style="color: white; margin: 0;">${COMPANY_NAME}</h1>
        <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Thank You!</p>
      </div>
      
      <div style="padding: 30px; background: white;">
        <h2 style="color: #333;">Thank you for reaching out, ${data.name}!</h2>
        
        <p style="color: #666; line-height: 1.6;">
          We've received your message and appreciate you taking the time to contact us. 
          Our team will review your inquiry and get back to you within 24 hours.
        </p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #333; margin-top: 0;">Your Message:</h3>
          <p style="color: #666; font-style: italic;">"${data.message}"</p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="https://softeriosolutions.com" style="background: #14b8a6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 25px; font-weight: bold;">
            Visit Our Website
          </a>
        </div>
      </div>
      
      <div style="background: #f8f9fa; padding: 20px; text-align: center;">
        <p style="color: #999; margin: 0; font-size: 12px;">
          © ${new Date().getFullYear()} ${COMPANY_NAME}. All rights reserved.
        </p>
      </div>
    </div>
  `;
}

