import { db, isFirebaseConfigured } from '../firebase';
import { 
  collection, 
  getDocs, 
  writeBatch, 
  doc, 
  updateDoc 
} from 'firebase/firestore';
import { PATIENTS, DOCTORS, AMBULANCES } from './dummyData';

/**
 * Seeds the Firestore database with initial patient records, doctor directory, 
 * and ambulance status structures if the collections are empty.
 */
export async function seedDatabaseIfEmpty() {
  if (!isFirebaseConfigured) return;

  try {
    const patientsCol = collection(db, 'patients');
    const patientsSnapshot = await getDocs(patientsCol);

    if (patientsSnapshot.empty) {
      console.log("CityCare Database: Seeding Firestore collections...");

      // 1. Seed Patients (120 records)
      // Firestore batches are limited to 500 operations. We split our writes into batches of 40.
      const patientBatches = chunkArray(PATIENTS, 40);
      for (const batchItem of patientBatches) {
        const batch = writeBatch(db);
        batchItem.forEach((pat) => {
          const docRef = doc(patientsCol, pat.id);
          batch.set(docRef, pat);
        });
        await batch.commit();
      }
      console.log(`CityCare Database: 120 Patients loaded successfully.`);

      // 2. Seed Doctors (10 records)
      const doctorsCol = collection(db, 'doctors');
      const docBatch = writeBatch(db);
      DOCTORS.forEach((d) => {
        const docRef = doc(doctorsCol, d.id);
        docBatch.set(docRef, d);
      });
      await docBatch.commit();
      console.log(`CityCare Database: 10 Doctors loaded successfully.`);

      // 3. Seed Ambulances (9 records)
      const ambulancesCol = collection(db, 'ambulances');
      const ambBatch = writeBatch(db);
      AMBULANCES.forEach((a) => {
        const docRef = doc(ambulancesCol, String(a.id));
        // Save ID as string to match document ID
        ambBatch.set(docRef, a);
      });
      await ambBatch.commit();
      console.log(`CityCare Database: 9 Ambulances loaded successfully.`);

      console.log("CityCare Database: Firestore Seeding complete!");
    } else {
      console.log("CityCare Database: Collections already seeded.");
    }
  } catch (error) {
    console.error("CityCare Database: Seeding failed.", error);
  }
}

/**
 * Updates the active status of an ambulance in Firestore.
 */
export async function updateAmbulanceInDb(id, isActive) {
  if (!isFirebaseConfigured) return;
  try {
    const docRef = doc(db, 'ambulances', String(id));
    await updateDoc(docRef, { isActive });
  } catch (error) {
    console.error(`CityCare Database: Failed to update ambulance ${id}`, error);
  }
}

/**
 * Helper utility to segment array writes
 */
function chunkArray(array, size) {
  const result = [];
  for (let i = 0; i < array.length; i += size) {
    result.push(array.slice(i, i + size));
  }
  return result;
}
