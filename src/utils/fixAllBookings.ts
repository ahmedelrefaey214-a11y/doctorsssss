import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';

/**
 * Fix all bookings - set status to confirmed for all bookings
 * This is a one-time fix for existing bookings
 */
export const fixAllBookingsStatus = async () => {
    try {
        console.log('🔄 Fixing all bookings status...');
        
        const bookingsSnapshot = await getDocs(collection(db, 'bookings'));
        let updatedCount = 0;
        
        for (const bookingDoc of bookingsSnapshot.docs) {
            const bookingData = bookingDoc.data();
            
            // If status is not confirmed, update it
            if (bookingData.status !== 'confirmed') {
                await updateDoc(doc(db, 'bookings', bookingDoc.id), {
                    status: 'confirmed'
                });
                console.log(`✅ Updated booking ${bookingDoc.id} (${bookingData.patientName}) to confirmed`);
                updatedCount++;
            }
        }
        
        console.log(`✅ Fixed ${updatedCount} bookings!`);
        return { success: true, updatedCount };
    } catch (error) {
        console.error('❌ Error fixing bookings:', error);
        return { success: false, error };
    }
};
