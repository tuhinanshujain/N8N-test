import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SendEmailDto {
  @ApiProperty({ 
    description: 'Recipient email address(es). Can be a single email or an array of emails',
    example: 'user@example.com',
    oneOf: [
      { type: 'string', example: 'user@example.com' },
      { type: 'array', items: { type: 'string' }, example: ['user1@example.com', 'user2@example.com'] }
    ]
  })
  to: string | string[];

  @ApiProperty({ 
    description: 'Email subject line',
    example: 'Welcome to Travnet',
    minLength: 1,
    maxLength: 200
  })
  subject: string;

  @ApiPropertyOptional({ 
    description: 'HTML content of the email. Use this for rich formatted emails',
    example: '<h1>Welcome!</h1><p>Thank you for joining us.</p>'
  })
  html?: string;

  @ApiPropertyOptional({ 
    description: 'Plain text content of the email. Fallback for email clients that don\'t support HTML',
    example: 'Welcome! Thank you for joining us.'
  })
  text?: string;

  @ApiPropertyOptional({ 
    description: 'Sender email address. Defaults to configured SMTP user if not provided',
    example: 'noreply@travnet.com'
  })
  from?: string;
}

export class SendTemplatedEmailDto {
  @ApiProperty({ 
    description: 'Name of the email template to use',
    example: 'welcome',
    enum: ['welcome', 'password-reset', 'booking-confirmation', 'invoice'],
    examples: {
      welcome: {
        value: 'welcome',
        description: 'Welcome email for new users'
      },
      passwordReset: {
        value: 'password-reset',
        description: 'Password reset email with secure link'
      },
      bookingConfirmation: {
        value: 'booking-confirmation',
        description: 'Booking confirmation with travel details'
      },
      invoice: {
        value: 'invoice',
        description: 'Invoice email with payment details'
      }
    }
  })
  templateName: string;

  @ApiProperty({ 
    description: 'Recipient email address(es). Can be a single email or an array of emails',
    example: 'user@example.com',
    oneOf: [
      { type: 'string', example: 'user@example.com' },
      { type: 'array', items: { type: 'string' }, example: ['user1@example.com', 'user2@example.com'] }
    ]
  })
  to: string | string[];

  @ApiProperty({ 
    description: 'Template data/variables. Required fields depend on the template being used',
    examples: {
      welcome: {
        value: { 
          name: 'John Doe', 
          loginUrl: 'https://admin.travnet.com/login' 
        },
        description: 'Data for welcome template'
      },
      passwordReset: {
        value: { 
          name: 'John Doe', 
          resetUrl: 'https://admin.travnet.com/reset?token=abc123',
          expiryHours: '24'
        },
        description: 'Data for password-reset template'
      },
      bookingConfirmation: {
        value: {
          customerName: 'John Doe',
          bookingId: 'BK-2026-001',
          destination: 'Paris, France',
          travelDate: '2026-03-15',
          travelers: '2',
          currency: 'USD',
          amount: '2,500.00',
          bookingUrl: 'https://admin.travnet.com/bookings/BK-2026-001'
        },
        description: 'Data for booking-confirmation template'
      },
      invoice: {
        value: {
          invoiceNumber: 'INV-2026-001',
          invoiceDate: '2026-02-04',
          dueDate: '2026-02-18',
          customerName: 'John Doe',
          currency: 'USD',
          totalAmount: '2,500.00',
          invoiceUrl: 'https://admin.travnet.com/invoices/INV-2026-001'
        },
        description: 'Data for invoice template'
      }
    },
    type: 'object'
  })
  data: Record<string, any>;
}
