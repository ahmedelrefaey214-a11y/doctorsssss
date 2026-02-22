# 📧 EmailJS Setup Guide for Booking Notifications

## Overview
This guide will help you configure EmailJS to send automated email notifications to doctors when patients book appointments.

---

## 🔧 Step 1: Create EmailJS Account

1. Go to [EmailJS.com](https://www.emailjs.com/)
2. Click "Sign Up" and create a free account
3. Verify your email address

---

## 📝 Step 2: Add Email Service

1. After logging in, go to **Email Services** in the dashboard
2. Click **Add New Service**
3. Choose your email provider (Gmail, Outlook, etc.)
4. Follow the instructions to connect your email account
5. **Copy the Service ID** (it should be: `service_segar4v`)
6. Click **Create Service**

---

## 📄 Step 3: Create Email Template

1. Go to **Email Templates** in the dashboard
2. Click **Create New Template**
3. Set the **Template Name**: `Booking Notification`
4. Set the **Template ID**: `template_booking`

### Template Configuration:

**Subject:**
```
You Have a New Appointment Booking
```

**Content (HTML):**
```html
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .info-box { background: white; padding: 20px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #667eea; }
        .info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
        .info-label { font-weight: bold; color: #555; }
        .info-value { color: #333; }
        .button { display: inline-block; background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; margin: 20px 0; font-weight: bold; }
        .footer { text-align: center; padding: 20px; color: #888; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🩺 New Appointment Booking</h1>
            <p>You have received a new appointment request</p>
        </div>
        
        <div class="content">
            <h2>Patient Information</h2>
            <div class="info-box">
                <div class="info-row">
                    <span class="info-label">Patient Name:</span>
                    <span class="info-value">{{patient_name}}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Phone Number:</span>
                    <span class="info-value">{{patient_phone}}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Email:</span>
                    <span class="info-value">{{patient_email}}</span>
                </div>
            </div>

            <h2>Appointment Details</h2>
            <div class="info-box">
                <div class="info-row">
                    <span class="info-label">Date:</span>
                    <span class="info-value">{{appointment_date}}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Time:</span>
                    <span class="info-value">{{appointment_time}}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Consultation Price:</span>
                    <span class="info-value">{{consultation_price}}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Booking ID:</span>
                    <span class="info-value">{{booking_number}}</span>
                </div>
            </div>

            <div style="text-align: center;">
                <a href="{{dashboard_link}}" class="button">
                    View in Dashboard →
                </a>
            </div>

            <p style="color: #666; font-size: 14px; margin-top: 20px;">
                Please review this booking in your dashboard and confirm the appointment with the patient.
            </p>
        </div>

        <div class="footer">
            <p>This is an automated notification from your Doctor Booking System</p>
            <p>© 2024 Doctor Booking Platform. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
```

5. Click **Save**

---

## 🔑 Step 4: Get Your Public Key

1. Go to **Account** → **General**
2. Find your **Public Key** (it looks like: `YOUR_PUBLIC_KEY`)
3. Copy this key

---

## ⚙️ Step 5: Update Your Code

Open the file: `src/services/emailService.ts`

Replace the following line:
```typescript
const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY'; // Replace with your EmailJS public key
```

With your actual public key:
```typescript
const EMAILJS_PUBLIC_KEY = 'your_actual_public_key_here';
```

---

## ✅ Step 6: Test the Integration

1. Save all changes
2. Restart your development server:
   ```bash
   npm run dev
   ```
3. Go to a doctor's profile page
4. Book an appointment as a patient
5. Check the doctor's email inbox for the notification

---

## 🔍 Troubleshooting

### Email not sending?

1. **Check Console Logs**: Open browser DevTools → Console tab
   - Look for "✅ Email sent successfully" or "❌ Failed to send email"

2. **Verify EmailJS Configuration**:
   - Service ID: `service_segar4v`
   - Template ID: `template_booking`
   - Public Key is correct

3. **Check Email Service Status**:
   - Go to EmailJS dashboard
   - Verify your email service is connected and active

4. **Test EmailJS Directly**:
   - Go to your template in EmailJS dashboard
   - Click "Test it" button
   - Send a test email to verify the template works

### Common Issues:

- **"Service not found"**: Double-check your Service ID
- **"Template not found"**: Verify Template ID is `template_booking`
- **"Invalid public key"**: Make sure you copied the correct public key
- **Email goes to spam**: Add your domain to EmailJS allowed domains

---

## 📊 Monitoring

### Check Email Delivery:

1. Go to EmailJS Dashboard → **Email Log**
2. View all sent emails and their status
3. Check for any failed deliveries

### Free Plan Limits:

- **200 emails per month** (free tier)
- Upgrade to paid plan for more emails

---

## 🎯 What Happens Now?

When a patient books an appointment:

1. ✅ Booking is saved to Firebase database
2. ✅ Booking appears in Doctor Dashboard under "New Appointments"
3. ✅ Email is automatically sent to doctor's registered email
4. ✅ Doctor receives notification with all booking details
5. ✅ Doctor can click button to go directly to dashboard

---

## 🔐 Security Notes

- Never commit your EmailJS public key to public repositories
- Consider using environment variables for production
- Monitor your email usage to avoid exceeding limits

---

## 📞 Support

If you need help:
- EmailJS Documentation: https://www.emailjs.com/docs/
- EmailJS Support: support@emailjs.com

---

## ✨ Features Implemented

✅ Automatic email notifications to doctors
✅ Beautiful HTML email template
✅ Complete booking details in email
✅ Direct link to dashboard
✅ Error handling and logging
✅ No impact on website performance
✅ Scalable and maintainable code

---

**Setup Complete! 🎉**

Your booking system now automatically notifies doctors via email when patients book appointments.
