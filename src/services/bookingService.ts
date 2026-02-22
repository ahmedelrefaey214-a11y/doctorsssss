import {
    collection,
    doc,
    addDoc,
    getDocs,
    query,
    where,
    serverTimestamp,
    Timestamp,
    deleteDoc,
    getDoc,
    updateDoc,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { sendBookingNotificationToDoctor } from './brevoEmailService';
import { formatDateForEmail } from './emailService';

// Generate random booking number
const generateBookingNumber = (): string => {
    return 'BK' + Math.random().toString(36).substr(2, 9).toUpperCase();
};

// Create booking without account
export const createGuestBooking = async (
    doctorId: string,
    doctorName: string,
    date: string,
    timeSlot: string,
    patientName: string,
    patientMobile: string,
    patientEmail: string,
    caseDescription: string
): Promise<{ bookingNumber: string; bookingId: string }> => {
    try {
        const bookingNumber = generateBookingNumber();
        
        const bookingData = {
            doctorId,
            doctorName,
            date,
            timeSlot,
            patientName,
            patientMobile,
            patientEmail: patientEmail || '',
            caseDescription: caseDescription || '',
            bookingNumber,
            status: 'confirmed',
            isGuest: true,
            createdAt: serverTimestamp(),
            confirmedAt: serverTimestamp(),
        };

        // 1️⃣ Save booking to database first
        const docRef = await addDoc(collection(db, 'bookings'), bookingData);
        console.log('✅ Booking saved successfully:', docRef.id);
        
        // 2️⃣ Get doctor details and update earnings
        try {
            const doctorRef = doc(db, 'doctors', doctorId);
            const doctorDoc = await getDoc(doctorRef);
            
            if (doctorDoc.exists()) {
                const doctorData = doctorDoc.data();
                const doctorEmail = doctorData.email;
                const consultationPrice = doctorData.consultationPrice || 0;
                
                // Add consultation price to doctor's earnings
                const currentEarnings = doctorData.totalEarnings || 0;
                await updateDoc(doctorRef, {
                    totalEarnings: currentEarnings + consultationPrice
                });
                console.log('✅ Doctor earnings updated:', consultationPrice);
                
                if (doctorEmail) {
                    // 3️⃣ Send email notification to doctor
                    const emailResult = await sendBookingNotificationToDoctor({
                        doctorEmail,
                        doctorName,
                        patientName,
                        patientPhone: patientMobile,
                        patientEmail: patientEmail || 'Not provided',
                        appointmentDate: formatDateForEmail(date),
                        appointmentTime: timeSlot,
                        consultationPrice,
                        bookingId: docRef.id,
                        bookingNumber,
                        dashboardLink: `${window.location.origin}/doctor-dashboard`,
                    });
                    
                    if (emailResult.success) {
                        console.log('✅ Email notification sent to doctor');
                    } else {
                        console.error('❌ Email notification failed:', emailResult.error);
                    }
                } else {
                    console.warn('⚠️ Doctor email not found, skipping email notification');
                }
            }
        } catch (emailError) {
            // Log error but don't fail the booking
            console.error('❌ Error sending email notification:', emailError);
        }
        
        return {
            bookingNumber,
            bookingId: docRef.id,
        };
    } catch (error) {
        console.error('Error creating guest booking:', error);
        throw error;
    }
};

// Get bookings for a doctor
export const getDoctorBookings = async (doctorId: string): Promise<any[]> => {
    try {
        const bookingsQuery = query(
            collection(db, 'bookings'),
            where('doctorId', '==', doctorId)
        );

        const snapshot = await getDocs(bookingsQuery);
        const bookings = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate(),
        }));

        // Sort by date and time
        return bookings.sort((a, b) => {
            const dateA = new Date(a.date + ' ' + a.timeSlot).getTime();
            const dateB = new Date(b.date + ' ' + b.timeSlot).getTime();
            return dateB - dateA;
        });
    } catch (error) {
        console.error('Error fetching doctor bookings:', error);
        return [];
    }
};

// Get booked slots for a specific date
export const getBookedSlots = async (doctorId: string, date: string): Promise<string[]> => {
    try {
        const bookingsQuery = query(
            collection(db, 'bookings'),
            where('doctorId', '==', doctorId),
            where('date', '==', date)
        );

        const snapshot = await getDocs(bookingsQuery);
        // Filter out cancelled bookings in JavaScript instead of Firestore query
        return snapshot.docs
            .filter(doc => doc.data().status !== 'cancelled')
            .map(doc => doc.data().timeSlot);
    } catch (error) {
        console.error('Error fetching booked slots:', error);
        return [];
    }
};

// Delete old messages (older than 1 week)
export const deleteOldMessages = async (): Promise<void> => {
    try {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        
        // Get all chats
        const chatsSnapshot = await getDocs(collection(db, 'chats'));
        
        for (const chatDoc of chatsSnapshot.docs) {
            const messagesQuery = query(
                collection(db, 'chats', chatDoc.id, 'messages'),
                where('createdAt', '<', Timestamp.fromDate(oneWeekAgo))
            );
            
            const messagesSnapshot = await getDocs(messagesQuery);
            
            // Delete old messages
            const deletePromises = messagesSnapshot.docs.map(doc => deleteDoc(doc.ref));
            await Promise.all(deletePromises);
            
            console.log(`Deleted ${messagesSnapshot.size} old messages from chat ${chatDoc.id}`);
        }
    } catch (error) {
        console.error('Error deleting old messages:', error);
        throw error;
    }
};

// Send confirmation email (placeholder - needs email service integration)
export const sendBookingConfirmationEmail = async (
    email: string,
    bookingDetails: {
        bookingNumber: string;
        doctorName: string;
        date: string;
        timeSlot: string;
        patientName: string;
    }
): Promise<void> => {
    // This would integrate with an email service like SendGrid, AWS SES, etc.
    // For now, we'll just log it
    console.log('Sending confirmation email to:', email);
    console.log('Booking details:', bookingDetails);
    
    // TODO: Integrate with email service
    // Example with SendGrid:
    // await sendEmail({
    //     to: email,
    //     subject: `Booking Confirmation - ${bookingDetails.bookingNumber}`,
    //     html: `...email template...`
    // });
};

// Accept booking
export const acceptBooking = async (bookingId: string): Promise<void> => {
    try {
        const bookingRef = doc(db, 'bookings', bookingId);
        const bookingDoc = await getDoc(bookingRef);
        
        if (!bookingDoc.exists()) {
            throw new Error('Booking not found');
        }
        
        const bookingData = bookingDoc.data();
        
        // Update booking status to accepted
        await updateDoc(bookingRef, {
            status: 'accepted',
            acceptedAt: serverTimestamp(),
        });
        
        // Create appointment from booking
        // For guest bookings, we don't have a patientId, so we'll create a simplified appointment
        const appointmentData: any = {
            doctorId: bookingData.doctorId,
            doctorName: bookingData.doctorName,
            patientName: bookingData.patientName,
            patientPhone: bookingData.patientMobile,
            patientEmail: bookingData.patientEmail || '',
            date: bookingData.date,
            time: bookingData.timeSlot,
            status: 'confirmed',
            notes: bookingData.caseDescription || '',
            bookingId: bookingId,
            bookingNumber: bookingData.bookingNumber,
            isGuest: bookingData.isGuest || false,
            createdAt: serverTimestamp(),
        };
        
        // If there's a patientId (registered user), add it
        if (bookingData.patientId) {
            appointmentData.patientId = bookingData.patientId;
        }
        
        await addDoc(collection(db, 'appointments'), appointmentData);
        
        console.log('✅ Booking accepted and appointment created successfully');
    } catch (error) {
        console.error('Error accepting booking:', error);
        throw error;
    }
};

// Reject booking
export const rejectBooking = async (bookingId: string, reason?: string): Promise<void> => {
    try {
        const bookingRef = doc(db, 'bookings', bookingId);
        const bookingDoc = await getDoc(bookingRef);
        
        if (!bookingDoc.exists()) {
            throw new Error('Booking not found');
        }
        
        // Update booking status to rejected
        await updateDoc(bookingRef, {
            status: 'rejected',
            rejectedAt: serverTimestamp(),
            rejectionReason: reason || '',
        });
        
        console.log('✅ Booking rejected successfully');
    } catch (error) {
        console.error('Error rejecting booking:', error);
        throw error;
    }
};

// Cancel booking
export const cancelBooking = async (bookingId: string): Promise<void> => {
    try {
        const bookingRef = doc(db, 'bookings', bookingId);
        const bookingDoc = await getDoc(bookingRef);
        
        if (!bookingDoc.exists()) {
            throw new Error('Booking not found');
        }
        
        // Update booking status to cancelled
        await updateDoc(bookingRef, {
            status: 'cancelled',
            cancelledAt: serverTimestamp(),
        });
        
        console.log('✅ Booking cancelled successfully');
    } catch (error) {
        console.error('Error cancelling booking:', error);
        throw error;
    }
};
