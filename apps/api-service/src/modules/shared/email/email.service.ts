import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import nodemailer, { Transporter } from 'nodemailer';
import Handlebars from 'handlebars';
import { emailTemplates } from './templates';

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
  attachments?: Array<{
    filename: string;
    content?: string | Buffer;
    path?: string;
  }>;
}

interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

class BaseEmailService {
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

  getTemplateDetails(): Array<{ name: string; subject: string; variables: string[] }> {
    const details: Array<{ name: string; subject: string; variables: string[] }> = [];
    
    this.templates.forEach((template, name) => {
      // Extract variables from template using regex to find {{variable}}
      const variableRegex = /\{\{(\w+)\}\}/g;
      const variablesSet = new Set<string>();
      
      // Extract from subject
      let match;
      while ((match = variableRegex.exec(template.subject)) !== null) {
        variablesSet.add(match[1]);
      }
      
      // Extract from html
      variableRegex.lastIndex = 0;
      while ((match = variableRegex.exec(template.html)) !== null) {
        variablesSet.add(match[1]);
      }
      
      // Extract from text if exists
      if (template.text) {
        variableRegex.lastIndex = 0;
        while ((match = variableRegex.exec(template.text)) !== null) {
          variablesSet.add(match[1]);
        }
      }
      
      details.push({
        name,
        subject: template.subject,
        variables: Array.from(variablesSet).sort(),
      });
    });
    
    return details;
  }
}

function createEmailServiceFromEnv(): BaseEmailService {
  const config: EmailConfig = {
    host: process.env.SMTP_HOST || 'smtp.hostinger.com',
    port: parseInt(process.env.SMTP_PORT || '465', 10),
    secure: process.env.SMTP_SECURE === 'true' || true,
    auth: {
      user: process.env.SMTP_USER || 'travnet@tjtripmaker.com',
      pass: process.env.SMTP_PASS || '',
    },
  };

  return new BaseEmailService(config);
}

@Injectable()
export class EmailService implements OnModuleInit {
  private readonly logger = new Logger(EmailService.name);
  private emailService: BaseEmailService;

  async onModuleInit() {
    this.emailService = createEmailServiceFromEnv();
    
    // Register all templates
    Object.entries(emailTemplates).forEach(([name, template]) => {
      this.emailService.registerTemplate(name, template);
    });

    // Verify connection on startup
    const isConnected = await this.emailService.verifyConnection();
    if (isConnected) {
      this.logger.log('Email service connected successfully');
    } else {
      this.logger.warn('Email service connection failed - emails will not be sent');
    }
  }

  async sendEmail(options: {
    to: string | string[];
    subject: string;
    html?: string;
    text?: string;
    from?: string;
  }) {
    try {
      await this.emailService.sendEmail(options);
      this.logger.log(`Email sent to ${options.to}`);
    } catch (error) {
      this.logger.error(`Failed to send email: ${error.message}`);
      throw error;
    }
  }

  async sendTemplatedEmail(
    templateName: string,
    to: string | string[],
    data: Record<string, any>
  ) {
    try {
      await this.emailService.sendTemplatedEmail(templateName, to, data);
      this.logger.log(`Templated email '${templateName}' sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send templated email: ${error.message}`);
      throw error;
    }
  }

  async verifyConnection(): Promise<boolean> {
    return this.emailService.verifyConnection();
  }

  getAvailableTemplates(): string[] {
    return this.emailService.getTemplateNames();
  }

  getTemplateDetails() {
    return this.emailService.getTemplateDetails();
  }
}
