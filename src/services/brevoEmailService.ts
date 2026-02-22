// Brevo Email Service Configuration
// https://app.brevo.com/

interface BookingEmailData {
  doctorEmail: string;
  doctorName: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  appointmentDate: string;
  appointmentTime: string;
  consultationPrice: number;
  bookingId: string;
  bookingNumber: string;
  dashboardLink: string;
}

/**
 * Send booking notification email to doctor using Brevo API
 */
export const sendBookingNotificationToDoctor = async (
  bookingData: BookingEmailData
): Promise<{ success: boolean; error?: string }> => {
  try {
    // Brevo API Configuration
    const BREVO_API_KEY = import.meta.env.VITE_BREVO_API_KEY;
    const SENDER_EMAIL = import.meta.env.VITE_SENDER_EMAIL || 'noreply@healthconnect.com';
    const SENDER_NAME = import.meta.env.VITE_SENDER_NAME || 'Health Connect';

    if (!BREVO_API_KEY) {
      console.error('❌ Brevo API Key is not configured');
      return { 
        success: false, 
        error: 'Brevo API Key is missing. Please add VITE_BREVO_API_KEY to your .env file' 
      };
    }

    // Prepare email content
    const emailContent = {
      sender: {
        name: SENDER_NAME,
        email: SENDER_EMAIL
      },
      to: [
        {
          email: bookingData.doctorEmail,
          name: bookingData.doctorName
        }
      ],
      subject: `حجز جديد - ${bookingData.patientName}`,
      htmlContent: `
        <!DOCTYPE html>
        <html dir="rtl" lang="ar">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              background-color: #f5f7fa;
              margin: 0;
              padding: 20px;
              direction: rtl;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              background-color: #ffffff;
              border-radius: 16px;
              overflow: hidden;
              box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 30px;
              text-align: center;
            }
            .header h1 {
              margin: 0;
              font-size: 28px;
              font-weight: bold;
            }
            .content {
              padding: 30px;
            }
            .booking-info {
              background-color: #f8f9fa;
              border-radius: 12px;
              padding: 20px;
              margin: 20px 0;
            }
            .info-row {
              display: flex;
              justify-content: space-between;
              padding: 12px 0;
              border-bottom: 1px solid #e9ecef;
            }
            .info-row:last-child {
              border-bottom: none;
            }
            .label {
              font-weight: bold;
              color: #495057;
            }
            .value {
              color: #212529;
            }
            .booking-number {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 15px;
              border-radius: 8px;
              text-align: center;
              font-size: 24px;
              font-weight: bold;
              margin: 20px 0;
            }
            .button {
              display: inline-block;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 15px 30px;
              text-decoration: none;
              border-radius: 8px;
              font-weight: bold;
              text-align: center;
              margin: 20px 0;
            }
            .footer {
              background-color: #f8f9fa;
              padding: 20px;
              text-align: center;
              color: #6c757d;
              font-size: 14px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🩺 حجز موعد جديد</h1>
            </div>
            
            <div class="content">
              <p style="font-size: 18px; color: #212529;">
                مرحباً د. <strong>${bookingData.doctorName}</strong>،
              </p>
              
              <p style="color: #495057;">
                لديك حجز موعد جديد من مريض. يرجى مراجعة التفاصيل أدناه:
              </p>
              
              <div class="booking-number">
                رقم الحجز: ${bookingData.bookingNumber}
              </div>
              
              <div class="booking-info">
                <div class="info-row">
                  <span class="label">👤 اسم المريض:</span>
                  <span class="value">${bookingData.patientName}</span>
                </div>
                
                <div class="info-row">
                  <span class="label">📱 رقم الهاتف:</span>
                  <span class="value">${bookingData.patientPhone}</span>
                </div>
                
                ${bookingData.patientEmail !== 'Not provided' ? `
                <div class="info-row">
                  <span class="label">📧 البريد الإلكتروني:</span>
                  <span class="value">${bookingData.patientEmail}</span>
                </div>
                ` : ''}
                
                <div class="info-row">
                  <span class="label">📅 تاريخ الموعد:</span>
                  <span class="value">${bookingData.appointmentDate}</span>
                </div>
                
                <div class="info-row">
                  <span class="label">🕐 وقت الموعد:</span>
                  <span class="value">${bookingData.appointmentTime}</span>
                </div>
                
                <div class="info-row">
                  <span class="label">💰 سعر الكشف:</span>
                  <span class="value">${bookingData.consultationPrice} جنيه</span>
                </div>
              </div>
              
              <div style="text-align: center;">
                <a href="${bookingData.dashboardLink}" class="button">
                  عرض في لوحة التحكم
                </a>
              </div>
              
              <p style="color: #6c757d; font-size: 14px; margin-top: 30px;">
                يمكنك إدارة هذا الحجز من خلال لوحة التحكم الخاصة بك.
              </p>
            </div>
            
            <div class="footer">
              <p>هذا البريد الإلكتروني تم إرساله تلقائياً من منصة Health Connect</p>
              <p>© 2024 Health Connect. جميع الحقوق محفوظة.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    // Send email via Brevo API
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'api-key': BREVO_API_KEY,
        'content-type': 'application/json'
      },
      body: JSON.stringify(emailContent)
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ Brevo API Error:', errorData);
      return { 
        success: false, 
        error: `Brevo API Error: ${errorData.message || response.statusText}` 
      };
    }

    const result = await response.json();
    console.log('✅ Email sent successfully via Brevo:', result);

    return { success: true };

  } catch (error: any) {
    console.error('❌ Failed to send email via Brevo:', error);
    return { 
      success: false, 
      error: error.message || 'Unknown error occurred' 
    };
  }
};
