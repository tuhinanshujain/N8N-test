import nodemailer, { Transporter } from 'nodemailer';
import Handlebars from 'handlebars';

export interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
}

export interface EmailOptions {
  from?: string;
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
  attachments?: Array<{
    filename: string;
    content?: string | Buffer;
    path?: string;
  }>;
}

export interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

export class EmailService {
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

  /**
   * Register an email template
   */
  registerTemplate(name: string, template: EmailTemplate): void {
    this.templates.set(name, template);
  }

  /**
   * Send email using a registered template
   */
  async sendTemplatedEmail(
    templateName: string,
    to: string | string[],
    data: Record<string, any>,
    options?: { from?: string; attachments?: EmailOptions['attachments'] }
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
      from: options?.from,
      to,
      subject,
      html,
      text,
      attachments: options?.attachments,
    });
  }

  /**
   * Send a plain email
   */
  async sendEmail(options: EmailOptions): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: options.from || this.defaultFrom,
        to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
        attachments: options.attachments,
      });
    } catch (error) {
      throw new Error(`Failed to send email: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Verify SMTP connection
   */
  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      return true;
    } catch (error) {
      console.error('Email service connection failed:', error);
      return false;
    }
  }

  /**
   * Get list of registered templates
   */
  getTemplateNames(): string[] {
    return Array.from(this.templates.keys());
  }
}

// Factory function to create email service instance
export function createEmailService(config: EmailConfig): EmailService {
  return new EmailService(config);
}

// Default configuration from environment variables
export function createEmailServiceFromEnv(): EmailService {
  const config: EmailConfig = {
    host: process.env.SMTP_HOST || 'smtp.hostinger.com',
    port: parseInt(process.env.SMTP_PORT || '465', 10),
    secure: process.env.SMTP_SECURE === 'true' || true,
    auth: {
      user: process.env.SMTP_USER || 'travnet@tjtripmaker.com',
      pass: process.env.SMTP_PASS || '',
    },
  };

  return new EmailService(config);
}

export default EmailService;
