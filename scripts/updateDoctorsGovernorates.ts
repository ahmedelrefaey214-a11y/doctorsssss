/**
 * Script to update all doctors with bilingual governorate fields
 * Run this once to add governorateEn and governorateAr to existing doctors
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { getGovernorateEn } from '../src/utils/governorates';

// Firebase config - replace with your actual config
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function updateDoctorsGovernorates() {
  console.log('🔄 Starting governorate update for all doctors...\n');

  try {
    const doctorsSnapshot = await getDocs(collection(db, 'doctors'));
    let updated = 0;
    let skipped = 0;

    for (const doctorDoc of doctorsSnapshot.docs) {
      const data = doctorDoc.data();
      const governorate = data.governorate;

      if (!governorate) {
        console.log(`⏭️  Skipping ${doctorDoc.id} - no governorate`);
        skipped++;
        continue;
      }

      // Check if already has bilingual fields
      if (data.governorateEn && data.governorateAr) {
        console.log(`✓ ${doctorDoc.id} already has bilingual governorates`);
        skipped++;
        continue;
      }

      // Update with bilingual fields
      const governorateAr = data.governorateAr || governorate;
      const governorateEn = data.governorateEn || getGovernorateEn(governorateAr);

      await updateDoc(doc(db, 'doctors', doctorDoc.id), {
        governorateAr,
        governorateEn,
      });

      console.log(`✅ Updated ${doctorDoc.id}: ${governorateAr} → ${governorateEn}`);
      updated++;
    }

    console.log(`\n✨ Done! Updated: ${updated}, Skipped: ${skipped}`);
  } catch (error) {
    console.error('❌ Error updating doctors:', error);
  }
}

updateDoctorsGovernorates();
