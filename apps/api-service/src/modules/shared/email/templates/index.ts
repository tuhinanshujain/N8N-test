export interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

export const emailTemplates: Record<string, EmailTemplate> = {
  welcome: {
    subject: 'Welcome to Travnet, {{name}}!',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .button { display: inline-block; padding: 10px 20px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Travnet!</h1>
          </div>
          <div class="content">
            <h2>Hello {{name}},</h2>
            <p>Thank you for joining Travnet. We're excited to have you on board!</p>
            <p>Your account has been successfully created and you can now start exploring our platform.</p>
            <p style="text-align: center; margin: 30px 0;">
              <a href="{{loginUrl}}" class="button">Get Started</a>
            </p>
            <p>If you have any questions, feel free to reach out to our support team.</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 Travnet. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: 'Welcome to Travnet, {{name}}! Thank you for joining us. Visit {{loginUrl}} to get started.',
  },

  'password-reset': {
    subject: 'Reset Your Travnet Password',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #2196F3; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .button { display: inline-block; padding: 10px 20px; background-color: #2196F3; color: white; text-decoration: none; border-radius: 5px; }
          .warning { background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 10px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset Request</h1>
          </div>
          <div class="content">
            <h2>Hello {{name}},</h2>
            <p>We received a request to reset your password for your Travnet account.</p>
            <p style="text-align: center; margin: 30px 0;">
              <a href="{{resetUrl}}" class="button">Reset Password</a>
            </p>
            <p>This link will expire in {{expiryHours}} hours.</p>
            <div class="warning">
              <strong>Security Notice:</strong> If you didn't request this password reset, please ignore this email or contact support if you have concerns.
            </div>
          </div>
          <div class="footer">
            <p>&copy; 2026 Travnet. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: 'Password Reset Request - Click here to reset your password: {{resetUrl}} (expires in {{expiryHours}} hours)',
  },

  'booking-confirmation': {
    subject: 'Booking Confirmation - {{bookingId}}',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #FF9800; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .booking-details { background-color: white; padding: 15px; margin: 20px 0; border-left: 4px solid #FF9800; }
          .button { display: inline-block; padding: 10px 20px; background-color: #FF9800; color: white; text-decoration: none; border-radius: 5px; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Booking Confirmed!</h1>
          </div>
          <div class="content">
            <h2>Hello {{customerName}},</h2>
            <p>Your booking has been confirmed. Here are the details:</p>
            <div class="booking-details">
              <p><strong>Booking ID:</strong> {{bookingId}}</p>
              <p><strong>Destination:</strong> {{destination}}</p>
              <p><strong>Travel Date:</strong> {{travelDate}}</p>
              <p><strong>Number of Travelers:</strong> {{travelers}}</p>
              <p><strong>Total Amount:</strong> {{currency}} {{amount}}</p>
            </div>
            <p style="text-align: center; margin: 30px 0;">
              <a href="{{bookingUrl}}" class="button">View Booking Details</a>
            </p>
            <p>We look forward to serving you!</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 Travnet. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: 'Booking Confirmed! Booking ID: {{bookingId}}, Destination: {{destination}}, Travel Date: {{travelDate}}. View details: {{bookingUrl}}',
  },

  invoice: {
    subject: 'Invoice {{invoiceNumber}} - Travnet',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #9C27B0; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .invoice-details { background-color: white; padding: 15px; margin: 20px 0; }
          .button { display: inline-block; padding: 10px 20px; background-color: #9C27B0; color: white; text-decoration: none; border-radius: 5px; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
          table { width: 100%; border-collapse: collapse; margin: 15px 0; }
          th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
          th { background-color: #f2f2f2; }
          .total { font-size: 18px; font-weight: bold; text-align: right; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Invoice</h1>
          </div>
          <div class="content">
            <div class="invoice-details">
              <p><strong>Invoice Number:</strong> {{invoiceNumber}}</p>
              <p><strong>Date:</strong> {{invoiceDate}}</p>
              <p><strong>Due Date:</strong> {{dueDate}}</p>
              <p><strong>Bill To:</strong> {{customerName}}</p>
            </div>
            <p>Dear {{customerName}},</p>
            <p>Please find your invoice details below:</p>
            <p style="text-align: center; margin: 30px 0;">
              <a href="{{invoiceUrl}}" class="button">View Invoice</a>
            </p>
            <div class="total">
              <p>Total Amount: {{currency}} {{totalAmount}}</p>
            </div>
            <p>Payment is due by {{dueDate}}. Thank you for your business!</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 Travnet. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: 'Invoice {{invoiceNumber}} - Amount: {{currency}} {{totalAmount}}, Due: {{dueDate}}. View invoice: {{invoiceUrl}}',
  },
};
