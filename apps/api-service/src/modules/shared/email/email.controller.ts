import { Controller, Post, Body, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { EmailService } from './email.service';
import { SendEmailDto, SendTemplatedEmailDto } from './dto/email.dto';

@ApiTags('email')
@Controller('email')
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Post('send')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Send a plain email',
    description: 'Send a custom email with HTML and/or plain text content to one or multiple recipients'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Email sent successfully',
    schema: {
      example: { message: 'Email sent successfully' }
    }
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid request - missing required fields or invalid email format' 
  })
  @ApiResponse({ 
    status: 500, 
    description: 'Failed to send email - SMTP error or connection issue' 
  })
  async sendEmail(@Body() dto: SendEmailDto) {
    await this.emailService.sendEmail({
      to: dto.to,
      subject: dto.subject,
      html: dto.html,
      text: dto.text,
      from: dto.from,
    });
    return { message: 'Email sent successfully' };
  }

  @Post('send-template')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Send an email using a template',
    description: 'Send an email using a pre-defined template with dynamic data. Available templates: welcome, password-reset, booking-confirmation, invoice'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Email sent successfully',
    schema: {
      example: { message: 'Email sent successfully' }
    }
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid request or template not found' 
  })
  @ApiResponse({ 
    status: 500, 
    description: 'Failed to send email - SMTP error or connection issue' 
  })
  async sendTemplatedEmail(@Body() dto: SendTemplatedEmailDto) {
    await this.emailService.sendTemplatedEmail(
      dto.templateName,
      dto.to,
      dto.data
    );
    return { message: 'Email sent successfully' };
  }

  @Get('templates')
  @ApiOperation({ 
    summary: 'Get list of available email templates',
    description: 'Returns detailed information about all registered email templates including required variables'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'List of available templates with details',
    schema: {
      example: {
        templates: [
          {
            name: 'welcome',
            subject: 'Welcome to Travnet, {{name}}!',
            variables: ['loginUrl', 'name']
          },
          {
            name: 'password-reset',
            subject: 'Reset Your Travnet Password',
            variables: ['expiryHours', 'name', 'resetUrl']
          },
          {
            name: 'booking-confirmation',
            subject: 'Booking Confirmation - {{bookingId}}',
            variables: ['amount', 'bookingId', 'bookingUrl', 'currency', 'customerName', 'destination', 'travelDate', 'travelers']
          },
          {
            name: 'invoice',
            subject: 'Invoice {{invoiceNumber}} - Travnet',
            variables: ['currency', 'customerName', 'dueDate', 'invoiceDate', 'invoiceNumber', 'invoiceUrl', 'totalAmount']
          }
        ]
      }
    }
  })
  getTemplates() {
    return {
      templates: this.emailService.getTemplateDetails(),
    };
  }

  @Get('verify')
  @ApiOperation({ 
    summary: 'Verify email service connection',
    description: 'Check if the SMTP server connection is working properly. Useful for health checks and troubleshooting'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Connection status',
    schema: {
      example: {
        connected: true,
        message: 'Email service is connected'
      }
    }
  })
  async verifyConnection() {
    const isConnected = await this.emailService.verifyConnection();
    return {
      connected: isConnected,
      message: isConnected ? 'Email service is connected' : 'Email service connection failed',
    };
  }
}
