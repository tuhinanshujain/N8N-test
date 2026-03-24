/**
 * Email Service Usage Examples
 * 
 * This file contains examples of how to use the email service
 * in different scenarios throughout the application.
 */

import { EmailService } from './email.service';

export class EmailExamples {
  constructor(private readonly emailService: EmailService) {}

  /**
   * Example 1: Send welcome email to new user
   */
  async sendWelcomeEmail(userEmail: string, userName: string) {
    await this.emailService.sendTemplatedEmail('welcome', userEmail, {
      name: userName,
      loginUrl: 'https://admin.travnet.com/login',
    });
  }

  /**
   * Example 2: Send password reset email
   */
  async sendPasswordResetEmail(
    userEmail: string,
    userName: string,
    resetToken: string
  ) {
    const resetUrl = `https://admin.travnet.com/reset-password?token=${resetToken}`;
    
    await this.emailService.sendTemplatedEmail('password-reset', userEmail, {
      name: userName,
      resetUrl,
      expiryHours: '24',
    });
  }

  /**
   * Example 3: Send booking confirmation
   */
  async sendBookingConfirmation(booking: {
    customerEmail: string;
    customerName: string;
    bookingId: string;
    destination: string;
    travelDate: string;
    travelers: number;
    amount: number;
    currency: string;
  }) {
    await this.emailService.sendTemplatedEmail(
      'booking-confirmation',
      booking.customerEmail,
      {
        customerName: booking.customerName,
        bookingId: booking.bookingId,
        destination: booking.destination,
        travelDate: booking.travelDate,
        travelers: booking.travelers.toString(),
        currency: booking.currency,
        amount: booking.amount.toLocaleString('en-US', { minimumFractionDigits: 2 }),
        bookingUrl: `https://admin.travnet.com/bookings/${booking.bookingId}`,
      }
    );
  }

  /**
   * Example 4: Send invoice
   */
  async sendInvoice(invoice: {
    customerEmail: string;
    customerName: string;
    invoiceNumber: string;
    invoiceDate: string;
    dueDate: string;
    totalAmount: number;
    currency: string;
  }) {
    await this.emailService.sendTemplatedEmail('invoice', invoice.customerEmail, {
      invoiceNumber: invoice.invoiceNumber,
      invoiceDate: invoice.invoiceDate,
      dueDate: invoice.dueDate,
      customerName: invoice.customerName,
      currency: invoice.currency,
      totalAmount: invoice.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 }),
      invoiceUrl: `https://admin.travnet.com/invoices/${invoice.invoiceNumber}`,
    });
  }

  /**
   * Example 5: Send custom email with HTML
   */
  async sendCustomEmail(
    to: string,
    subject: string,
    htmlContent: string,
    textContent?: string
  ) {
    await this.emailService.sendEmail({
      to,
      subject,
      html: htmlContent,
      text: textContent,
    });
  }

  /**
   * Example 6: Send email to multiple recipients
   */
  async sendBulkEmail(recipients: string[], subject: string, htmlContent: string) {
    await this.emailService.sendEmail({
      to: recipients,
      subject,
      html: htmlContent,
    });
  }

  /**
   * Example 7: Send email with custom sender
   */
  async sendEmailFromCustomSender(
    to: string,
    from: string,
    subject: string,
    htmlContent: string
  ) {
    await this.emailService.sendEmail({
      to,
      from,
      subject,
      html: htmlContent,
    });
  }
}

/**
 * Integration Examples for Different Modules
 */

// Example: In Auth Module
export class AuthEmailService {
  constructor(private readonly emailService: EmailService) {}

  async sendVerificationEmail(email: string, name: string, token: string) {
    const verifyUrl = `https://admin.travnet.com/verify-email?token=${token}`;
    
    await this.emailService.sendEmail({
      to: email,
      subject: 'Verify Your Email - Travnet',
      html: `
        <h1>Welcome ${name}!</h1>
        <p>Please verify your email address by clicking the link below:</p>
        <a href="${verifyUrl}">Verify Email</a>
        <p>This link will expire in 24 hours.</p>
      `,
    });
  }
}

// Example: In Booking Module
export class BookingEmailService {
  constructor(private readonly emailService: EmailService) {}

  async sendBookingReminder(
    email: string,
    customerName: string,
    bookingId: string,
    travelDate: string
  ) {
    await this.emailService.sendEmail({
      to: email,
      subject: `Reminder: Your trip is coming up! - ${bookingId}`,
      html: `
        <h1>Hi ${customerName},</h1>
        <p>This is a friendly reminder that your trip is scheduled for ${travelDate}.</p>
        <p>Booking Reference: ${bookingId}</p>
        <a href="https://admin.travnet.com/bookings/${bookingId}">View Booking Details</a>
      `,
    });
  }
}

// Example: In Support Module
export class SupportEmailService {
  constructor(private readonly emailService: EmailService) {}

  async sendSupportTicketConfirmation(
    email: string,
    ticketId: string,
    subject: string
  ) {
    await this.emailService.sendEmail({
      to: email,
      subject: `Support Ticket Created - ${ticketId}`,
      html: `
        <h1>Support Ticket Confirmation</h1>
        <p>Your support ticket has been created successfully.</p>
        <p><strong>Ticket ID:</strong> ${ticketId}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p>Our team will respond within 24 hours.</p>
      `,
    });
  }
}
