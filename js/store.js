/* MEDVIA data layer — everything is stored in the browser via localStorage.
   Collections: patients, specialists, referrals, appointments, plus the provider profile. */

var Store = (function () {
  var KEY = 'medvia.db.v1';
  var db = null;

  function isoDaysFromNow(days) {
    var d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10); // YYYY-MM-DD
  }

  function seed() {
    return {
      profile: {
        name: 'Dr. Daniel M.',
        role: 'General Practitioner',
        affiliation: "St. Jude's Regional Medical Center",
        email: 'd.m@stjudes-medvia.org',
        phone: '(555) 123-4567 ext. 890',
        about: 'Board-certified General Practitioner with over 12 years of experience providing comprehensive medical care to adults and seniors. Dedicated to preventative medicine, chronic disease management, and fostering long-term doctor-patient relationships.',
        specialties: ['Preventative Care', 'Diabetes Management', 'Hypertension', 'Geriatrics'],
        education: [
          { title: 'M.D., Medicine', detail: 'University of Medical Sciences, 2010' },
          { title: 'Residency, Family Medicine', detail: 'City General Hospital, 2010-2013' }
        ],
        languages: [
          { name: 'English', level: 'Native' },
          { name: 'Spanish', level: 'Fluent' },
          { name: 'French', level: 'Medical' }
        ],
        verified: true,
        licenseNumber: 'KMPDC/00812',
        licenseAuthority: 'Kenya Medical Practitioners Board',
        availability: [
          { day: 'Monday', hours: '8:00 AM - 4:00 PM' },
          { day: 'Tuesday', hours: '9:00 AM - 5:00 PM' },
          { day: 'Wednesday', hours: '8:00 AM - 12:00 PM' },
          { day: 'Thursday', hours: '9:00 AM - 5:00 PM' },
          { day: 'Friday', hours: '8:00 AM - 3:00 PM' },
          { day: 'Saturday', hours: 'Unavailable' },
          { day: 'Sunday', hours: 'Unavailable' }
        ],
        acceptingPatients: true
      },

      patients: [
        {
          id: 'p1', code: 'MC-8492-R', name: 'Robert Chen', gender: 'Male', dob: '1954-11-12',
          phone: '(555) 201-8834', email: 'robert.chen@mail.com', status: 'Active',
          conditions: ['Hypertension', 'High cholesterol'],
          medications: [{ name: 'Lisinopril 10mg', dose: '1 tablet daily' }, { name: 'Atorvastatin 20mg', dose: '1 tablet at bedtime' }],
          vitals: { bp: '120/80', hr: '72 bpm', weight: '185 lbs', temp: '98.6°F' },
          lastVisit: isoDaysFromNow(-38), lastVisitReason: 'Routine Checkup',
          notes: [{ date: isoDaysFromNow(-38), text: 'Blood pressure stable. Continue current medication.' }]
        },
        {
          id: 'p2', code: 'MC-7731-J', name: 'Sarah Jenkins', gender: 'Female', dob: '1982-03-15',
          phone: '(555) 340-1120', email: 'sarah.jenkins@mail.com', status: 'Follow-up',
          conditions: ['Arrhythmia (suspected)'],
          medications: [],
          vitals: { bp: '130/85', hr: '88 bpm', weight: '142 lbs', temp: '98.4°F' },
          lastVisit: isoDaysFromNow(-83), lastVisitReason: 'Consultation',
          notes: [{ date: isoDaysFromNow(-83), text: 'Reports palpitations. Referred to cardiology for assessment.' }]
        },
        {
          id: 'p3', code: 'MC-9102-E', name: 'Elena Rodriguez', gender: 'Female', dob: '1990-09-22',
          phone: '(555) 887-2210', email: 'elena.rodriguez@mail.com', status: 'Inactive',
          conditions: [],
          medications: [],
          vitals: { bp: '118/76', hr: '68 bpm', weight: '128 lbs', temp: '98.6°F' },
          lastVisit: isoDaysFromNow(-156), lastVisitReason: 'Annual Physical',
          notes: []
        },
        {
          id: 'p4', code: 'MC-5521-M', name: 'Marcus Johnson', gender: 'Male', dob: '1975-06-02',
          phone: '(555) 462-9987', email: 'marcus.johnson@mail.com', status: 'Active',
          conditions: ['Type 2 diabetes'],
          medications: [{ name: 'Metformin 500mg', dose: '2 tablets daily' }],
          vitals: { bp: '126/82', hr: '75 bpm', weight: '198 lbs', temp: '98.7°F' },
          lastVisit: isoDaysFromNow(-21), lastVisitReason: 'Diabetes review',
          notes: [{ date: isoDaysFromNow(-21), text: 'HbA1c improved to 6.9%. Encourage continued diet plan.' }]
        },
        {
          id: 'p5', code: 'MC-9943-V', name: 'Eleanor Vance', gender: 'Female', dob: '1954-12-04',
          phone: '(555) 118-4471', email: 'eleanor.vance@mail.com', status: 'Active',
          conditions: ['Mild hypertension'],
          medications: [{ name: 'Lisinopril 10mg', dose: '1 tablet daily' }],
          vitals: { bp: '134/86', hr: '80 bpm', weight: '150 lbs', temp: '98.5°F' },
          lastVisit: isoDaysFromNow(-12), lastVisitReason: 'Cardiac symptoms',
          notes: [{ date: isoDaysFromNow(-12), text: 'Recurring shortness of breath on exertion. Cardiology referral created.' }]
        },
        {
          id: 'p6', code: 'MC-3310-S', name: 'David Smith', gender: 'Male', dob: '1968-01-30',
          phone: '(555) 671-0034', email: 'david.smith@mail.com', status: 'Follow-up',
          conditions: ['Abnormal lab results'],
          medications: [],
          vitals: { bp: '128/84', hr: '77 bpm', weight: '176 lbs', temp: '98.8°F' },
          lastVisit: isoDaysFromNow(-6), lastVisitReason: 'Lab work',
          notes: [{ date: isoDaysFromNow(-6), text: 'Lab results abnormal — liver panel elevated. Needs follow-up call.' }]
        }
      ],

      hospitals: [
        { id: 'h1', name: 'Nairobi Hospital', country: 'Kenya', location: 'Nairobi, Kenya', specialties: ['Cardiology', 'Cardiology (2nd)'], accredited: true, beds: 350 },
        { id: 'h2', name: 'Mulago Hospital', country: 'Uganda', location: 'Kampala, Uganda', specialties: ['Neurology'], accredited: true, beds: 1790 },
        { id: 'h3', name: 'Aga Khan Hospital', country: 'Tanzania', location: 'Dar es Salaam, Tanzania', specialties: ['Oncology'], accredited: true, beds: 254 },
        { id: 'h4', name: "St. Jude Medical Center", country: 'Kenya', location: 'Nairobi, Kenya', specialties: ['Cardiology'], accredited: true, beds: 168 },
        { id: 'h5', name: 'Kenyatta National Hospital', country: 'Kenya', location: 'Nairobi, Kenya', specialties: ['Orthopedics'], accredited: true, beds: 1800 },
        { id: 'h6', name: 'Case Hospital', country: 'Uganda', location: 'Kampala, Uganda', specialties: ['Dermatology'], accredited: false, beds: 120 }
      ],

      specialists: [
        { id: 's1', name: 'Dr. Emmanuel Omondi', specialty: 'Cardiology', hospital: 'Nairobi Hospital', country: 'Kenya', languages: 'English, Swahili', nextAvailable: isoDaysFromNow(3), verified: true },
        { id: 's2', name: 'Dr. Grace Mutoni', specialty: 'Neurology', hospital: 'Mulago Hospital', country: 'Uganda', languages: 'English, Luganda', nextAvailable: isoDaysFromNow(5), verified: true },
        { id: 's3', name: 'Dr. John Kiarie', specialty: 'Oncology', hospital: 'Aga Khan Hospital', country: 'Tanzania', languages: 'English, Swahili', nextAvailable: isoDaysFromNow(10), verified: true },
        { id: 's4', name: 'Dr. Aris Thorne', specialty: 'Cardiology', hospital: 'St. Jude Medical Center', country: 'Kenya', languages: 'English', nextAvailable: isoDaysFromNow(4), verified: true },
        { id: 's5', name: 'Dr. Amina Hassan', specialty: 'Orthopedics', hospital: 'Kenyatta National Hospital', country: 'Kenya', languages: 'English, Swahili, Arabic', nextAvailable: isoDaysFromNow(7), verified: true },
        { id: 's6', name: 'Dr. Peter Ssemwanga', specialty: 'Dermatology', hospital: 'Case Hospital', country: 'Uganda', languages: 'English, Luganda', nextAvailable: isoDaysFromNow(2), verified: false }
      ],

      referrals: [
        {
          id: 'REF-2024-894A', patientId: 'p5', specialty: 'Cardiology', specialistId: 's4', fromDoctorName: 'Dr. Daniel M.',
          priority: 'Routine', status: 'Under Review', dateSent: isoDaysFromNow(-11),
          reason: 'Patient presenting with recurring episodes of unexplained shortness of breath and mild angina during moderate physical exertion over the past 3 weeks. Resting ECG shows minor ST-segment depression. Seeking specialized cardiology assessment and potential stress echocardiogram.',
          summary: 'History of mild hypertension managed well with Lisinopril 10mg daily. No previous cardiac events. Family history includes paternal myocardial infarction at age 62. Recent blood work shows slightly elevated LDL cholesterol. Patient is a non-smoker, socially active, but reports decreasing stamina.',
          events: [
            { label: 'Created', date: isoDaysFromNow(-11) },
            { label: 'Specialist Selected', date: isoDaysFromNow(-11) },
            { label: 'Sent to Provider', date: isoDaysFromNow(-11) },
            { label: 'Under Review', date: isoDaysFromNow(-9) }
          ]
        },
        {
          id: 'REF-2024-771B', patientId: 'p1', specialty: 'Neurology', specialistId: 's2', fromDoctorName: 'Dr. Daniel M.',
          priority: 'Routine', status: 'Accepted', dateSent: isoDaysFromNow(-15),
          reason: 'Intermittent numbness in the left hand and occasional dizziness. Requesting neurological evaluation.',
          summary: 'Long-standing hypertension, well controlled. No history of stroke or TIA. Symptoms began roughly one month ago.',
          events: [
            { label: 'Created', date: isoDaysFromNow(-15) },
            { label: 'Sent to Provider', date: isoDaysFromNow(-15) },
            { label: 'Under Review', date: isoDaysFromNow(-13) },
            { label: 'Accepted', date: isoDaysFromNow(-10) }
          ]
        },
        {
          id: 'REF-2024-655C', patientId: 'p3', specialty: 'Orthopedics', specialistId: null, fromDoctorName: 'Dr. Daniel M.',
          priority: 'Routine', status: 'Sent', dateSent: isoDaysFromNow(-4),
          reason: 'Chronic right knee pain aggravated by running. Suspected meniscus injury; requesting orthopedic assessment and imaging review.',
          summary: 'Otherwise healthy adult. No previous surgery. Conservative treatment (rest, NSAIDs) provided limited relief.',
          events: [
            { label: 'Created', date: isoDaysFromNow(-4) },
            { label: 'Sent to Network', date: isoDaysFromNow(-4) }
          ]
        },
        {
          id: 'REF-2024-540D', patientId: 'p6', specialty: 'Cardiology', specialistId: 's1', fromDoctorName: 'Dr. Daniel M.',
          priority: 'Urgent', status: 'Completed', dateSent: isoDaysFromNow(-42),
          reason: 'Chest tightness with abnormal ECG findings. Urgent cardiology work-up requested.',
          summary: 'Stress test and echocardiogram completed. No significant coronary disease found. Discharged back to primary care with lifestyle guidance.',
          events: [
            { label: 'Created', date: isoDaysFromNow(-42) },
            { label: 'Sent to Provider', date: isoDaysFromNow(-42) },
            { label: 'Accepted', date: isoDaysFromNow(-40) },
            { label: 'Appointment Scheduled', date: isoDaysFromNow(-35) },
            { label: 'Completed', date: isoDaysFromNow(-28) }
          ]
        },
        {
          id: 'REF-2024-433E', patientId: 'p2', specialty: 'Cardiology', specialistId: 's4', fromDoctorName: 'Dr. Daniel M.',
          priority: 'Routine', status: 'Under Review', dateSent: isoDaysFromNow(-8),
          reason: 'Palpitations and irregular heartbeat episodes. Requesting Holter monitoring and specialist review.',
          summary: 'No structural heart disease known. Episodes last 2-5 minutes, several times per week. Caffeine intake moderate.',
          events: [
            { label: 'Created', date: isoDaysFromNow(-8) },
            { label: 'Sent to Provider', date: isoDaysFromNow(-8) },
            { label: 'Under Review', date: isoDaysFromNow(-7) }
          ]
        }
      ],

      appointments: [
        { id: 'a1', patientId: 'p2', date: isoDaysFromNow(0), time: '09:00', type: 'Online', reason: 'Follow-up', specialty: 'Cardiology', status: 'Confirmed', providerName: 'Dr. Aris Thorne' },
        { id: 'a2', patientId: 'p1', date: isoDaysFromNow(0), time: '10:30', type: 'In-person', reason: 'Initial Consult', specialty: 'Orthopedics', status: 'Confirmed', providerName: 'Dr. Amina Hassan' },
        { id: 'a3', patientId: 'p3', date: isoDaysFromNow(0), time: '11:15', type: 'In-person', reason: 'Test Results', specialty: 'General Practice', status: 'Pending', providerName: 'Dr. Daniel M.' },
        { id: 'a4', patientId: 'p4', date: isoDaysFromNow(1), time: '14:00', type: 'Online', reason: 'Diabetes Review', specialty: 'General Practice', status: 'Confirmed', providerName: 'Dr. Daniel M.' },
        { id: 'a5', patientId: 'p5', date: isoDaysFromNow(3), time: '09:30', type: 'In-person', reason: 'Cardiology Prep', specialty: 'Cardiology', status: 'Pending', providerName: 'Dr. Aris Thorne' },
        { id: 'a6', patientId: 'p1', date: isoDaysFromNow(-38), time: '10:00', type: 'In-person', reason: 'Routine Checkup', specialty: 'General Practice', status: 'Completed', providerName: 'Dr. Daniel M.' },
        { id: 'a7', patientId: 'p6', date: isoDaysFromNow(-6), time: '15:30', type: 'In-person', reason: 'Lab Work', specialty: 'General Practice', status: 'Completed', providerName: 'Dr. Daniel M.' }
      ],

      /* Provider credential-verification applications. Signing up as a provider
         creates one of these with status 'pending' — it intentionally does NOT
         grant dashboard access. A real backend would check the license number
         against the national medical board and have a human reviewer confirm
         identity + hospital affiliation before flipping status to 'verified'. */
      providerApplications: []
    };
  }

  function load() {
    if (db) return db;
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { /* storage unavailable */ }
    if (raw) {
      try { db = JSON.parse(raw); } catch (e) { db = null; }
    }
    if (!db) {
      db = seed();
      save();
    }
    return db;
  }

  function save() {
    localStorage.setItem(KEY, JSON.stringify(db));
  }

  function uid(prefix) {
    return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  return {
    /* Generic access */
    db: function () { return load(); },
    save: save,

    list: function (coll) { return load()[coll]; },
    find: function (coll, id) {
      return load()[coll].find(function (x) { return x.id === id; }) || null;
    },
    add: function (coll, item) {
      load()[coll].unshift(item);
      save();
      return item;
    },
    update: function (coll, id, patch) {
      var item = this.find(coll, id);
      if (item) { Object.assign(item, patch); save(); }
      return item;
    },
    remove: function (coll, id) {
      var arr = load()[coll];
      var i = arr.findIndex(function (x) { return x.id === id; });
      if (i >= 0) { arr.splice(i, 1); save(); }
    },

    /* Profile */
    profile: function () { return load().profile; },
    updateProfile: function (patch) { Object.assign(load().profile, patch); save(); },

    /* Helpers */
    uid: uid,
    newReferralId: function () {
      var n = 100 + load().referrals.length + Math.floor(Math.random() * 899);
      return 'REF-' + new Date().getFullYear() + '-' + n + String.fromCharCode(65 + Math.floor(Math.random() * 26));
    },
    newPatientCode: function () {
      return 'MC-' + Math.floor(1000 + Math.random() * 9000) + '-' + String.fromCharCode(65 + Math.floor(Math.random() * 26));
    },
    patient: function (id) { return this.find('patients', id); },
    patientName: function (id) {
      var p = this.find('patients', id);
      return p ? p.name : 'Unknown patient';
    },
    specialist: function (id) { return id ? this.find('specialists', id) : null; },

    /* ---------- Provider credential verification ---------- */
    submitApplication: function (data) {
      var app = {
        id: uid('APP'),
        status: 'pending', // 'pending' | 'verified' | 'rejected'
        submittedAt: new Date().toISOString(),
        fullName: data.fullName, email: data.email, phone: data.phone,
        country: data.country, licenseNumber: data.licenseNumber,
        licenseAuthority: data.licenseAuthority, specialty: data.specialty,
        yearsExperience: data.yearsExperience, hospital: data.hospital,
        licenseDocName: data.licenseDocName || null, idDocName: data.idDocName || null
      };
      load().providerApplications.push(app);
      save();
      return app;
    },
    findApplication: function (email) {
      var apps = load().providerApplications.filter(function (a) {
        return a.email.toLowerCase() === String(email).toLowerCase();
      });
      return apps.length ? apps[apps.length - 1] : null;
    },
    listApplications: function () { return load().providerApplications; },

    /* ---------- Patient accounts (used by the patient portal) ---------- */
    findPatientByEmail: function (email) {
      return load().patients.find(function (p) {
        return p.email && p.email.toLowerCase() === String(email).toLowerCase();
      }) || null;
    },
    createPatientAccount: function (data) {
      var patient = {
        id: uid('p'), code: this.newPatientCode(), name: data.name, gender: data.gender || 'Not specified',
        dob: data.dob || '', phone: data.phone || '', email: data.email, status: 'Active',
        conditions: [], medications: [], vitals: {}, lastVisit: null, lastVisitReason: '', notes: []
      };
      load().patients.push(patient);
      save();
      return patient;
    },

    /* Reset all data back to the demo seed */
    reset: function () {
      db = seed();
      save();
    }
  };
})();
