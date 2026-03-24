import * as dotenv from 'dotenv';
import * as path from 'path';
import nodemailer, { Transporter } from 'nodemailer';
import Handlebars from 'handlebars';
import { emailTemplates, EmailTemplate } from './templates';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
}

interface EmailOptions {
  from?: string;
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
}

class TestEmailService {
  private transporter: Transporter;
  private defaultFrom: string;
  private templates: Map<string, EmailTemplate> = new Map();

  constructor(config: EmailConfig) {
    this.transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: {
        user: config.auth.user,
        pass: config.auth.pass,
      },
    });
    this.defaultFrom = config.auth.user;
  }

  registerTemplate(name: string, template: EmailTemplate): void {
    this.templates.set(name, template);
  }

  async sendTemplatedEmail(
    templateName: string,
    to: string | string[],
    data: Record<string, any>
  ): Promise<void> {
    const template = this.templates.get(templateName);
    if (!template) {
      throw new Error(`Email template '${templateName}' not found`);
    }

    const subjectTemplate = Handlebars.compile(template.subject);
    const htmlTemplate = Handlebars.compile(template.html);
    const textTemplate = template.text ? Handlebars.compile(template.text) : null;

    const subject = subjectTemplate(data);
    const html = htmlTemplate(data);
    const text = textTemplate ? textTemplate(data) : undefined;

    await this.sendEmail({
      to,
      subject,
      html,
      text,
    });
  }

  async sendEmail(options: EmailOptions): Promise<void> {
    await this.transporter.sendMail({
      from: options.from || this.defaultFrom,
      to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    });
  }

  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      return true;
    } catch (error) {
      console.error('Email service connection failed:', error);
      return false;
    }
  }

  getTemplateNames(): string[] {
    return Array.from(this.templates.keys());
  }
}

function createEmailServiceFromEnv(): TestEmailService {
  const config: EmailConfig = {
    host: process.env.SMTP_HOST || 'smtp.hostinger.com',
    port: parseInt(process.env.SMTP_PORT || '465', 10),
    secure: process.env.SMTP_SECURE === 'true' || true,
    auth: {
      user: process.env.SMTP_USER || 'travnet@tjtripmaker.com',
      pass: process.env.SMTP_PASS || '',
    },
  };

  return new TestEmailService(config);
}

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

async function testEmailService() {
  console.log('🚀 Starting Email Service Test...\n');

  // Create email service
  const emailService = createEmailServiceFromEnv();

  // Register templates
  Object.entries(emailTemplates).forEach(([name, template]) => {
    emailService.registerTemplate(name, template);
  });

  console.log('📧 SMTP Configuration:');
  console.log(`   Host: ${process.env.SMTP_HOST}`);
  console.log(`   Port: ${process.env.SMTP_PORT}`);
  console.log(`   User: ${process.env.SMTP_USER}`);
  console.log(`   Secure: ${process.env.SMTP_SECURE || 'true'}\n`);

  // Test 1: Verify connection
  console.log('🔍 Test 1: Verifying SMTP connection...');
  try {
    const isConnected = await emailService.verifyConnection();
    if (isConnected) {
      console.log('✅ SMTP connection successful!\n');
    } else {
      console.log('❌ SMTP connection failed!\n');
      return;
    }
  } catch (error) {
    console.error('❌ Connection error:', error.message);
    return;
  }

  // Test 2: List available templates
  console.log('📋 Test 2: Available Templates:');
  const templates = emailService.getTemplateNames();
  templates.forEach(template => console.log(`   - ${template}`));
  console.log('');

  // Get test recipient from command line or use default
  const testRecipient = process.argv[2] || process.env.SMTP_USER;
  
  if (!testRecipient) {
    console.log('❌ No recipient email provided. Usage: npm run test:email <email@example.com>');
    return;
  }

  console.log(`📬 Sending test emails to: ${testRecipient}\n`);

  // Test 3: Send plain email
  console.log('📤 Test 3: Sending plain email...');
  try {
    await emailService.sendEmail({
      to: testRecipient,
      subject: 'Travnet Email Service Test',
      html: '<h1>Test Email</h1><p>This is a test email from Travnet email service.</p>',
      text: 'Test Email - This is a test email from Travnet email service.',
    });
    console.log('✅ Plain email sent successfully!\n');
  } catch (error) {
    console.error('❌ Failed to send plain email:', error.message, '\n');
  }

  // Test 4: Send welcome email template
  console.log('📤 Test 4: Sending welcome email template...');
  try {
    await emailService.sendTemplatedEmail('welcome', testRecipient, {
      name: 'Test User',
      loginUrl: 'https://admin.travnet.com/login',
    });
    console.log('✅ Welcome email sent successfully!\n');
  } catch (error) {
    console.error('❌ Failed to send welcome email:', error.message, '\n');
  }

  // Test 5: Send password reset email template
  console.log('📤 Test 5: Sending password reset email template...');
  try {
    await emailService.sendTemplatedEmail('password-reset', testRecipient, {
      name: 'Test User',
      resetUrl: 'https://admin.travnet.com/reset-password?token=abc123',
      expiryHours: '24',
    });
    console.log('✅ Password reset email sent successfully!\n');
  } catch (error) {
    console.error('❌ Failed to send password reset email:', error.message, '\n');
  }

  // Test 6: Send booking confirmation email template
  console.log('📤 Test 6: Sending booking confirmation email template...');
  try {
    await emailService.sendTemplatedEmail('booking-confirmation', testRecipient, {
      customerName: 'Test User',
      bookingId: 'BK-2026-001',
      destination: 'Paris, France',
      travelDate: '2026-03-15',
      travelers: '2',
      currency: 'USD',
      amount: '2,500.00',
      bookingUrl: 'https://admin.travnet.com/bookings/BK-2026-001',
    });
    console.log('✅ Booking confirmation email sent successfully!\n');
  } catch (error) {
    console.error('❌ Failed to send booking confirmation email:', error.message, '\n');
  }

  // Test 7: Send invoice email template
  console.log('📤 Test 7: Sending invoice email template...');
  try {
    await emailService.sendTemplatedEmail('invoice', testRecipient, {
      invoiceNumber: 'INV-2026-001',
      invoiceDate: '2026-02-04',
      dueDate: '2026-02-18',
      customerName: 'Test User',
      currency: 'USD',
      totalAmount: '2,500.00',
      invoiceUrl: 'https://admin.travnet.com/invoices/INV-2026-001',
    });
    console.log('✅ Invoice email sent successfully!\n');
  } catch (error) {
    console.error('❌ Failed to send invoice email:', error.message, '\n');
  }

  console.log('✨ Email service test completed!');
  console.log(`\n💡 Check your inbox at ${testRecipient} for the test emails.`);
}

// Run the test
testEmailService().catch(error => {
  console.error('❌ Test failed:', error);
  process.exit(1);
});
