// Simple seeded random to ensure consistent records on reload
function createRandom(seed) {
  let s = seed;
  return function() {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const random = createRandom(42);

const firstNames = ["James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda", "William", "Elizabeth", "David", "Barbara", "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah", "Charles", "Karen", "Christopher", "Nancy", "Daniel", "Lisa", "Matthew", "Betty", "Anthony", "Margaret", "Mark", "Sandra"];
const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson"];

const bloodGroups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const genders = ["Male", "Female", "Other"];

const medicalConditions = [
  { disease: "Cardiorespiratory Distress", roomType: "ICU", timeline: ["Admitted with severe breathing difficulty", "Initiated oxygen therapy", "Monitoring vitals, condition stabilizing"] },
  { disease: "Acute Appendicitis", roomType: "Gen", timeline: ["Presented with lower abdominal pain", "Appendecectomy performed successfully", "Post-op recovery, preparing for discharge"] },
  { disease: "Ischemic Stroke", roomType: "ICU", timeline: ["Admitted via emergency with slurred speech", "Administered thrombolytics", "Physiotherapy started, speech improving"] },
  { disease: "Severe Pneumonia", roomType: "Gen", timeline: ["Admitted with high fever and cough", "Intravenous antibiotics started", "Lungs clearing, fever subsided"] },
  { disease: "Acute Heart Failure", roomType: "ICU", timeline: ["Emergency admission due to chest tightness", "Placed on cardiac monitor & diuretics", "Cardiac rhythm stabilized"] },
  { disease: "Diabetic Ketoacidosis", roomType: "Gen", timeline: ["Admitted with high blood sugar", "Insulin drip protocol initiated", "Electrolyte levels balanced"] },
  { disease: "Femur Fracture", roomType: "Gen", timeline: ["Admitted post road traffic accident", "Orthopedic reduction surgery completed", "Mobilizing with walker support"] },
  { disease: "Severe Asthma Attack", roomType: "Gen", timeline: ["Presented with acute wheezing", "Nebulizer treatment started", "Respiration normalized"] },
  { disease: "Acute Cholecystitis", roomType: "Gen", timeline: ["Admitted with upper abdominal pain", "Scheduled for laparoscopic cholecystectomy", "Resting post-operatively"] },
  { disease: "Dehydration & Gastritis", roomType: "Gen", timeline: ["Presented with vomiting and fatigue", "IV fluids replenishment", "Tolerating oral intake, ready for discharge"] },
  { disease: "Renal Colic (Kidney Stones)", roomType: "Gen", timeline: ["Severe flank pain at admission", "Pain managed with NSAIDs, IV hydration", "Stone passed, discharge planned"] },
  { disease: "Chronic COPD Exacerbation", roomType: "Gen", timeline: ["Presented with shortness of breath", "Steroids and bronchodilators administered", "SPO2 stable at 94% on room air"] }
];

const relations = ["Spouse", "Father", "Mother", "Son", "Daughter", "Sibling", "Guardian"];

// List of Doctors
export const DOCTORS = [
  { name: "Dr. Rajesh Kumar", id: "EMP101", specialization: "Cardiologist", education: "MBBS, MD Cardiology", experience: "12 Years Experience", status: "Available", phone: "+91 9876543210", email: "rajesh.kumar@citycarehospital.com", address: "Bangalore, Karnataka" },
  { name: "Dr. Sarah Jenkins", id: "EMP102", specialization: "Pulmonologist", education: "MBBS, MD Pulmonology", experience: "8 Years Experience", status: "Available", phone: "+1 555-0102", email: "s.jenkins@citycarehospital.com", address: "Seattle, WA" },
  { name: "Dr. Amit Sharma", id: "EMP103", specialization: "Neurologist", education: "MBBS, DM Neurology", experience: "15 Years Experience", status: "On Duty", phone: "+91 9123456789", email: "amit.sharma@citycarehospital.com", address: "Mumbai, Maharashtra" },
  { name: "Dr. Elena Rostova", id: "EMP104", specialization: "General Surgeon", education: "MD, Board Certified General Surgery", experience: "10 Years Experience", status: "Available", phone: "+1 555-0104", email: "e.rostova@citycarehospital.com", address: "Chicago, IL" },
  { name: "Dr. David Vance", id: "EMP105", specialization: "Endocrinologist", education: "MD, Fellowship in Endocrinology", experience: "9 Years Experience", status: "On Leave", phone: "+1 555-0105", email: "d.vance@citycarehospital.com", address: "Boston, MA" },
  { name: "Dr. Priya Patel", id: "EMP106", specialization: "Pediatrician", education: "MBBS, DCH Pediatrics", experience: "11 Years Experience", status: "Available", phone: "+91 9811223344", email: "priya.patel@citycarehospital.com", address: "Ahmedabad, Gujarat" },
  { name: "Dr. Robert Carter", id: "EMP107", specialization: "Orthopedic Surgeon", experience: "14 Years Experience", education: "MBBS, MS Orthopedics", status: "Available", phone: "+1 555-0107", email: "r.carter@citycarehospital.com", address: "Denver, CO" },
  { name: "Dr. Kenji Sato", id: "EMP108", specialization: "Emergency Physician", experience: "7 Years Experience", education: "MD Emergency Medicine", status: "On Duty", phone: "+1 555-0108", email: "k.sato@citycarehospital.com", address: "San Francisco, CA" },
  { name: "Dr. Chloe Mercier", id: "EMP109", specialization: "Gastroenterologist", experience: "13 Years Experience", education: "MD Gastroenterology", status: "Available", phone: "+33 655 5109", email: "c.mercier@citycarehospital.com", address: "Paris, France" },
  { name: "Dr. James O'Connor", id: "EMP110", specialization: "Nephrologist", experience: "16 Years Experience", education: "MBBS, FRCPI Nephrology", status: "Available", phone: "+353 1555 110", email: "j.oconnor@citycarehospital.com", address: "Dublin, Ireland" }
];

// Generate 120 Patients
const generatePatients = () => {
  const list = [];
  for (let i = 1; i <= 120; i++) {
    const id = `P${String(i).padStart(3, '0')}`;
    const fIdx = Math.floor(random() * firstNames.length);
    const lIdx = Math.floor(random() * lastNames.length);
    const name = `${firstNames[fIdx]} ${lastNames[lIdx]}`;
    const age = Math.floor(random() * 70) + 18;
    const gender = genders[Math.floor(random() * genders.length)];
    const bg = bloodGroups[Math.floor(random() * bloodGroups.length)];
    const condIdx = Math.floor(random() * medicalConditions.length);
    const condition = medicalConditions[condIdx];
    
    // Status MUST be either IN or OUT
    // Let's make roughly 65% IN and 35% OUT
    const status = random() < 0.65 ? "IN" : "OUT";
    
    // Room number
    let room = "N/A";
    if (status === "IN") {
      if (condition.roomType === "ICU") {
        room = `ICU-0${Math.floor(random() * 5) + 1}`;
      } else {
        room = `${Math.floor(random() * 3) + 1}0${Math.floor(random() * 9) + 1}`;
      }
    }
    
    const billTotal = Math.round((random() * 3000 + 200) * 100) / 100;
    const isPaid = random() < 0.6 ? "YES" : "NO";
    const billDue = isPaid === "YES" ? 0.00 : billTotal;
    
    const doc = DOCTORS[Math.floor(random() * DOCTORS.length)];
    
    const phone = `+1 555-0${String(100 + i)}`;
    const email = `${name.toLowerCase().replace(" ", ".")}@example.com`;
    const address = `${Math.floor(random() * 900) + 100} Oak Street, Apt ${Math.floor(random() * 30) + 1}, Metro City`;
    
    const pocF = firstNames[Math.floor(random() * firstNames.length)];
    const pocL = lastNames[Math.floor(random() * lastNames.length)];
    const poc = `${pocF} ${pocL}`;
    const relation = relations[Math.floor(random() * relations.length)];
    const contactPhone = `+1 555-0${String(300 + i)}`;
    
    const admDay = Math.floor(random() * 20) + 1;
    const admissionDate = `${admDay} May 2026`;
    
    // Create Timeline dates
    const timeline = [
      { date: `${admDay} May 2026`, event: condition.timeline[0] },
      { date: `${admDay + 1} May 2026`, event: condition.timeline[1] },
      { date: `${admDay + 2} May 2026`, event: condition.timeline[2] }
    ];

    list.push({
      id,
      name,
      age,
      gender,
      bloodGroup: bg,
      disease: condition.disease,
      room,
      status,
      billDue,
      billPaid: isPaid,
      phone,
      email,
      address,
      poc,
      relation,
      contactPhone,
      doctorAssigned: doc.name,
      admissionDate,
      timeline
    });
  }
  return list;
};

export const PATIENTS = generatePatients();

// Bed Inventory Config
export const BEDS = {
  icuAvailable: 15,
  generalAvailable: 42,
  emergencyAvailable: 12,
  icuTotal: 30,
  generalTotal: 100,
  emergencyTotal: 25,
};

// Initial Ambulances list
export const AMBULANCES = [
  { id: 1, name: 'Ambulance 1', isActive: false, patientName: 'Janet Foster', spo2: 97, bp: '118/75', temp: '98.6°F', hr: 75, location: '3rd Cross Central Park, Bangalore', driverName: 'Officer Sean', driverPhone: '+1 555-9001', employeeId: 'DRV-101', emergencyStatus: 'Stable Transport', eta: '12 Mins', distanceRemaining: '5.2 km' },
  { id: 2, name: 'Ambulance 2', isActive: false, patientName: 'Kyle Vance', spo2: 95, bp: '128/82', temp: '99.1°F', hr: 88, location: 'High Street Mall Intersection, Bangalore', driverName: 'Officer Dean', driverPhone: '+1 555-9002', employeeId: 'DRV-102', emergencyStatus: 'Fever Check', eta: '8 Mins', distanceRemaining: '3.1 km' },
  { id: 3, name: 'Ambulance 3', isActive: false, patientName: 'Peter Parker', spo2: 98, bp: '120/80', temp: '98.4°F', hr: 70, location: 'Queensboro Bridge Lane 1, Bangalore', driverName: 'Officer Web', driverPhone: '+1 555-9003', employeeId: 'DRV-103', emergencyStatus: 'Fracture Recovery', eta: '15 Mins', distanceRemaining: '6.8 km' },
  { id: 4, name: 'Ambulance 4', isActive: true, patientName: 'William Thompson', spo2: 92, bp: '120/80', temp: '99.0°F', hr: 108, location: 'Metro Station Junction 4, Bangalore', driverName: 'Officer Roger', driverPhone: '+1 555-9004', employeeId: 'DRV-104', emergencyStatus: 'Cardiac Warning', eta: '4 Mins', distanceRemaining: '1.4 km' },
  { id: 5, name: 'Ambulance 5', isActive: false, patientName: 'Clara Oswald', spo2: 99, bp: '115/70', temp: '98.0°F', hr: 78, location: '7th Avenue Library, Bangalore', driverName: 'Officer Smith', driverPhone: '+1 555-9005', employeeId: 'DRV-105', emergencyStatus: 'Asthma Stabilization', eta: '10 Mins', distanceRemaining: '4.0 km' },
  { id: 6, name: 'Ambulance 6', isActive: false, patientName: 'Donna Noble', spo2: 91, bp: '135/90', temp: '100.2°F', hr: 115, location: 'North Highway Mile 42, Bangalore', driverName: 'Officer Tyler', driverPhone: '+1 555-9006', employeeId: 'DRV-106', emergencyStatus: 'Heat Stroke Crisis', eta: '6 Mins', distanceRemaining: '2.5 km' },
  { id: 7, name: 'Ambulance 7', isActive: false, patientName: 'Rory Williams', spo2: 94, bp: '125/85', temp: '99.1°F', hr: 90, location: 'Westside Apartments Room 4B, Bangalore', driverName: 'Officer Amy', driverPhone: '+1 555-9007', employeeId: 'DRV-107', emergencyStatus: 'Head Trauma', eta: '5 Mins', distanceRemaining: '2.1 km' },
  { id: 8, name: 'Ambulance 8', isActive: false, patientName: 'Martha Jones', spo2: 89, bp: '140/95', temp: '101.5°F', hr: 120, location: 'South Industrial Docks, Bangalore', driverName: 'Officer Jack', driverPhone: '+1 555-9008', employeeId: 'DRV-108', emergencyStatus: 'Respiratory Distress', eta: '3 Mins', distanceRemaining: '1.1 km' },
  { id: 9, name: 'Ambulance 9', isActive: false, patientName: 'Rose Tyler', spo2: 99, bp: '115/78', temp: '98.4°F', hr: 68, location: 'East Shopping District, Bangalore', driverName: 'Officer Mickey', driverPhone: '+1 555-9009', employeeId: 'DRV-109', emergencyStatus: 'Maternity Alert', eta: '9 Mins', distanceRemaining: '4.8 km' }
];
