const express = require('express');
const multer = require('multer');
const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const Application = require('../models/Application');
const { protect } = require('../middleware/auth');

// Create uploads directory if not exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer config for CV upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'CV-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and DOC files are allowed'), false);
    }
  }
});

// Zoho Mail transporter configuration - Port 587 with TLS
const createTransporter = () => {
  const email = process.env.ZOHO_EMAIL || 'hr@softeriosolutions.com';
  const password = process.env.ZOHO_PASSWORD || 'BmbXSwk7fvQk';
  
  console.log('📧 Zoho Config - Email:', email);
  console.log('📧 Zoho Config - Password Length:', password ? password.length : 0);
  console.log('📧 Zoho Config - Password (last 4):', password ? '***' + password.slice(-4) : 'NOT SET');
  console.log('📧 Zoho Config - Using ENV:', !!process.env.ZOHO_PASSWORD);
  
  if (!password || password.length < 8) {
    console.error('❌ Password is too short or not set!');
  }
  
  return nodemailer.createTransport({
    host: 'smtp.zoho.com',
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: email.trim(),
      pass: password.trim()
    },
    tls: {
      rejectUnauthorized: false,
      ciphers: 'SSLv3'
    },
    connectionTimeout: 30000,
    greetingTimeout: 30000,
    socketTimeout: 30000,
    debug: true, // Enable debug mode
    logger: true // Enable logging
  });
};

// Alternative Zoho transporter - smtppro with port 465
const createTransporterAlt = () => {
  const email = process.env.ZOHO_EMAIL || 'hr@softeriosolutions.com';
  const password = process.env.ZOHO_PASSWORD || 'BmbXSwk7fvQk';
  
  return nodemailer.createTransport({
    host: 'smtppro.zoho.com',
    port: 465,
    secure: true,
    auth: {
      user: email,
      pass: password
    },
    tls: {
      rejectUnauthorized: false
    },
    connectionTimeout: 30000,
    greetingTimeout: 30000,
    socketTimeout: 30000
  });
};

// Third option - port 465 direct SSL
const createTransporterThird = () => {
  const email = process.env.ZOHO_EMAIL || 'hr@softeriosolutions.com';
  const password = process.env.ZOHO_PASSWORD || 'BmbXSwk7fvQk';
  
  return nodemailer.createTransport({
    host: 'smtp.zoho.com',
    port: 465,
    secure: true,
    auth: {
      user: email,
      pass: password
    },
    tls: {
      rejectUnauthorized: false
    },
    connectionTimeout: 30000,
    greetingTimeout: 30000,
    socketTimeout: 30000
  });
};

// @route   GET /api/apply/check
// @desc    Check if user has already submitted application
// @access  Private
router.get('/check', protect, async (req, res) => {
  try {
    const application = await Application.findOne({ user: req.user.id });
    
    if (application) {
      return res.json({
        hasSubmitted: true,
        application: application
      });
    }
    
    res.json({
      hasSubmitted: false,
      application: null
    });
  } catch (error) {
    console.error('Check application error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/apply/my-application
// @desc    Get user's application
// @access  Private
router.get('/my-application', protect, async (req, res) => {
  try {
    const application = await Application.findOne({ user: req.user.id });
    
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'No application found'
      });
    }
    
    res.json({
      success: true,
      application: application
    });
  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/apply
// @desc    Submit job application
// @access  Private
router.post('/', protect, upload.single('cv'), async (req, res) => {
  try {
    // Check if user already submitted
    const existingApplication = await Application.findOne({ user: req.user.id });
    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted an application'
      });
    }

    const {
      fullName,
      email,
      phone,
      city,
      linkedinUrl,
      portfolioUrl,
      position,
      experience,
      currentCompany,
      expectedSalary,
      noticePeriod,
      skills,
      whyJoin,
      achievements,
      availability,
      workPreference,
      relocate,
      references
    } = req.body;

    console.log('📝 New application received from:', fullName);

    // Save to database
    const application = await Application.create({
      user: req.user.id,
      fullName,
      email,
      phone,
      city,
      linkedinUrl,
      portfolioUrl,
      position,
      experience,
      currentCompany,
      expectedSalary,
      noticePeriod,
      skills,
      whyJoin,
      achievements,
      availability,
      workPreference,
      relocate,
      references,
      cvPath: req.file ? req.file.path : null,
      cvOriginalName: req.file ? req.file.originalname : null
    });

    // Create email HTML content
    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #00e5ff, #00b4d8); padding: 20px; border-radius: 10px 10px 0 0; }
          .header h1 { color: #fff; margin: 0; font-size: 24px; }
          .content { background: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
          .section { margin-bottom: 20px; padding-bottom: 15px; border-bottom: 1px solid #eee; }
          .section h2 { color: #00b4d8; font-size: 16px; margin-bottom: 10px; }
          .field { margin-bottom: 8px; }
          .label { font-weight: bold; color: #555; }
          .value { color: #333; }
          .footer { background: #333; color: #fff; padding: 15px; text-align: center; border-radius: 0 0 10px 10px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🚀 New Job Application - Softerio Solutions</h1>
          </div>
          <div class="content">
            <div class="section">
              <h2>👤 Personal Information</h2>
              <div class="field"><span class="label">Full Name:</span> <span class="value">${fullName}</span></div>
              <div class="field"><span class="label">Email:</span> <span class="value">${email}</span></div>
              <div class="field"><span class="label">Phone:</span> <span class="value">${phone}</span></div>
              <div class="field"><span class="label">City:</span> <span class="value">${city || 'Not provided'}</span></div>
              <div class="field"><span class="label">LinkedIn:</span> <span class="value">${linkedinUrl || 'Not provided'}</span></div>
              <div class="field"><span class="label">Portfolio:</span> <span class="value">${portfolioUrl || 'Not provided'}</span></div>
            </div>
            
            <div class="section">
              <h2>💼 Professional Details</h2>
              <div class="field"><span class="label">Position:</span> <span class="value">${position}</span></div>
              <div class="field"><span class="label">Experience:</span> <span class="value">${experience}</span></div>
              <div class="field"><span class="label">Current Company:</span> <span class="value">${currentCompany || 'Not provided'}</span></div>
              <div class="field"><span class="label">Expected Salary:</span> <span class="value">${expectedSalary || 'Not provided'}</span></div>
              <div class="field"><span class="label">Notice Period:</span> <span class="value">${noticePeriod || 'Not provided'}</span></div>
              <div class="field"><span class="label">Key Skills:</span> <span class="value">${skills || 'Not provided'}</span></div>
            </div>
            
            <div class="section">
              <h2>📝 Questions & Answers</h2>
              <div class="field">
                <div class="label">Why do you want to join Softerio Solutions?</div>
                <div class="value" style="margin-top: 5px; padding: 10px; background: #fff; border-radius: 5px;">${whyJoin || 'Not provided'}</div>
              </div>
              <div class="field" style="margin-top: 15px;">
                <div class="label">Major Achievements/Projects:</div>
                <div class="value" style="margin-top: 5px; padding: 10px; background: #fff; border-radius: 5px;">${achievements || 'Not provided'}</div>
              </div>
            </div>
            
            <div class="section">
              <h2>📅 Availability & Preferences</h2>
              <div class="field"><span class="label">When can start:</span> <span class="value">${availability}</span></div>
              <div class="field"><span class="label">Work Preference:</span> <span class="value">${workPreference || 'Not provided'}</span></div>
              <div class="field"><span class="label">Willing to Relocate:</span> <span class="value">${relocate || 'Not provided'}</span></div>
              <div class="field"><span class="label">References:</span> <span class="value">${references || 'Not provided'}</span></div>
            </div>
          </div>
          <div class="footer">
            <p style="margin: 0;">📎 CV is attached to this email</p>
            <p style="margin: 5px 0 0; font-size: 12px;">Received on: ${new Date().toLocaleString()}</p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Email options
    const mailOptions = {
      from: '"Softerio Solutions Careers" <hr@softeriosolutions.com>',
      to: 'hr@softeriosolutions.com',
      replyTo: email,
      subject: `🚀 New Application: ${position} - ${fullName}`,
      html: emailHtml,
      attachments: req.file ? [{
        filename: `CV_${fullName.replace(/\s+/g, '_')}${path.extname(req.file.originalname)}`,
        path: req.file.path
      }] : []
    };

    // Try to send email with multiple methods
    let emailSent = false;
    
    // Method 1: smtp.zoho.com port 587 with TLS
    try {
      console.log('📧 Method 1: Trying smtp.zoho.com (port 587 TLS)...');
      console.log('   Email:', process.env.ZOHO_EMAIL || 'hr@softeriosolutions.com');
      const transporter = createTransporter();
      const info = await transporter.sendMail(mailOptions);
      console.log('✅ Email sent successfully via port 587!');
      console.log('   Message ID:', info.messageId);
      emailSent = true;
    } catch (err1) {
      console.error('⚠️ Method 1 failed:', err1.message);
      console.error('   Error code:', err1.code);
      console.error('   Full error:', err1);
      
      // Method 2: smtppro.zoho.com port 465
      try {
        console.log('📧 Method 2: Trying smtppro.zoho.com (port 465)...');
        const transporterAlt = createTransporterAlt();
        const info = await transporterAlt.sendMail(mailOptions);
        console.log('✅ Email sent successfully via smtppro!');
        console.log('   Message ID:', info.messageId);
        emailSent = true;
      } catch (err2) {
        console.error('⚠️ Method 2 failed:', err2.message);
        console.error('   Error code:', err2.code);
        
        // Method 3: smtp.zoho.com port 465
        try {
          console.log('📧 Method 3: Trying smtp.zoho.com (port 465 SSL)...');
          const transporterThird = createTransporterThird();
          const info = await transporterThird.sendMail(mailOptions);
          console.log('✅ Email sent successfully via port 465!');
          console.log('   Message ID:', info.messageId);
          emailSent = true;
        } catch (err3) {
          console.error('❌ All email methods failed!');
          console.error('   Last error:', err3.message);
          console.error('   Error code:', err3.code);
          console.error('   Full error:', err3);
          console.log('📌 Troubleshooting:');
          console.log('   1. Check Zoho Mail settings: https://mail.zoho.com');
          console.log('   2. Enable IMAP/SMTP in Zoho Mail settings');
          console.log('   3. Verify App Password is correct');
          console.log('   4. Check if 2FA is enabled (required for App Password)');
        }
      }
    }

    console.log('📁 Application saved to database:', application._id);
    console.log('📧 Email status:', emailSent ? '✅ Sent' : '❌ Failed');

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully!',
      application: application,
      emailSent: emailSent
    });

  } catch (error) {
    console.error('Application error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit application'
    });
  }
});

module.exports = router;

