import { collection, getDocs, doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';

/**
 * Recalculate total earnings for all doctors based on their confirmed bookings
 * Run this once to fix existing data
 */
export const recalculateAllDoctorEarnings = async () => {
    try {
        console.log('🔄 Starting earnings recalculation...');
        
        // Get all doctors
        const doctorsSnapshot = await getDocs(collection(db, 'doctors'));
        
        for (const doctorDoc of doctorsSnapshot.docs) {
            const doctorId = doctorDoc.id;
            const doctorData = doctorDoc.data();
            const consultationPrice = doctorData.consultationPrice || 0;
            
            // Get all confirmed bookings for this doctor
            const bookingsSnapshot = await getDocs(collection(db, 'bookings'));
            const doctorBookings = bookingsSnapshot.docs
                .map(doc => doc.data())
                .filter(booking => 
                    booking.doctorId === doctorId && 
                    booking.status === 'confirmed'
                );
            
            // Calculate total earnings
            const totalEarnings = doctorBookings.length * consultationPrice;
            
            // Update doctor's totalEarnings
            await updateDoc(doc(db, 'doctors', doctorId), {
                totalEarnings: totalEarnings
            });
            
            console.log(`✅ Doctor ${doctorData.displayName || doctorId}: ${doctorBookings.length} bookings × ${consultationPrice} EGP = ${totalEarnings} EGP`);
        }
        
        console.log('✅ Earnings recalculation completed!');
        return { success: true };
    } catch (error) {
        console.error('❌ Error recalculating earnings:', error);
        return { success: false, error };
    }
};

/**
 * Recalculate earnings for a specific doctor
 */
export const recalculateDoctorEarnings = async (doctorId: string) => {
    try {
        console.log(`🔄 Recalculating earnings for doctor ${doctorId}...`);
        
        // Get doctor data
        const doctorDoc = await getDoc(doc(db, 'doctors', doctorId));
        if (!doctorDoc.exists()) {
            throw new Error('Doctor not found');
        }
        
        const doctorData = doctorDoc.data();
        const consultationPrice = doctorData.consultationPrice || 0;
        
        // Get all bookings for this doctor (not just confirmed)
        const bookingsSnapshot = await getDocs(collection(db, 'bookings'));
        const allDoctorBookings = bookingsSnapshot.docs
            .map(doc => ({ id: doc.id, ...doc.data() }))
            .filter(booking => booking.doctorId === doctorId);
        
        console.log(`📊 Total bookings found: ${allDoctorBookings.length}`);
        
        // Log each booking status
        allDoctorBookings.forEach((booking: any) => {
            console.log(`  - ${booking.patientName}: ${booking.status} (${booking.date})`);
        });
        
        // Get only confirmed bookings
        const confirmedBookings = allDoctorBookings.filter((booking: any) => 
            booking.status === 'confirmed'
        );
        
        console.log(`✅ Confirmed bookings: ${confirmedBookings.length}`);
        
        // Calculate total earnings
        const totalEarnings = confirmedBookings.length * consultationPrice;
        
        // Update doctor's totalEarnings
        await updateDoc(doc(db, 'doctors', doctorId), {
            totalEarnings: totalEarnings
        });
        
        console.log(`✅ Updated: ${confirmedBookings.length} bookings × ${consultationPrice} EGP = ${totalEarnings} EGP`);
        
        return { success: true, totalEarnings, bookingsCount: confirmedBookings.length };
    } catch (error) {
        console.error('❌ Error recalculating earnings:', error);
        return { success: false, error };
    }
};
