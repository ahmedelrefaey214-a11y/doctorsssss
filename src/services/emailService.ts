import emailjs from '@emailjs/browser';

// EmailJS Configuration
const EMAILJS_SERVICE_ID = 'service_segar4v';
const EMAILJS_TEMPLATE_ID = 'template_booking'; // You'll need to create this template in EmailJS
const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY'; // Replace with your EmailJS public key

// Initialize EmailJS
emailjs.init(EMAILJS_PUBLIC_KEY);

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
 * Send booking notification email to doctor
 */
export const sendBookingNotificationToDoctor = async (
  bookingData: BookingEmailData
): Promise<{ success: boolean; error?: string }> => {
  try {
    // Prepare email template parameters
    const templateParams = {
      to_email: bookingData.doctorEmail,
      to_name: bookingData.doctorName,
      subject: 'You Have a New Appointment Booking',
      patient_name: bookingData.patientName,
      patient_phone: bookingData.patientPhone,
      patient_email: bookingData.patientEmail || 'Not provided',
      appointment_date: bookingData.appointmentDate,
      appointment_time: bookingData.appointmentTime,
      consultation_price: `${bookingData.consultationPrice} EGP`,
      booking_id: bookingData.bookingId,
      booking_number: bookingData.bookingNumber,
      dashboard_link: bookingData.dashboardLink,
    };

    // Send email using EmailJS
    const response = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      templateParams
    );

    console.log('✅ Email sent successfully to doctor:', bookingData.doctorEmail);
    console.log('EmailJS Response:', response);

    return { success: true };
  } catch (error: any) {
    console.error('❌ Failed to send email to doctor:', error);
    return {
      success: false,
      error: error?.text || error?.message || 'Unknown error occurred',
    };
  }
};

/**
 * Format date for email display
 */
export const formatDateForEmail = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * Format time for email display
 */
export const formatTimeForEmail = (timeString: string): string => {
  return timeString; // Already in HH:MM format
};
