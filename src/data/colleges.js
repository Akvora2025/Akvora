/**
 * Fallback College Directory for Akvora Internships
 *
 * Designed to mirror the Google Sheets `Colleges` tab schema:
 *   Columns: College Name | District | Location | Active Status
 *
 * When the Google Apps Script endpoint is connected, live active entries
 * are fetched from the `Colleges` sheet; this verified list acts as the
 * fallback dataset during local development, testing, or network fallback.
 */

export const OTHER_COLLEGE_OPTION = 'Other / College Not Listed';

export const TARGET_DISTRICTS = [
  'Hosur / Krishnagiri',
  'Krishnagiri',
  'Salem',
  'Dharmapuri'
];

export const FALLBACK_COLLEGES = [
  // Hosur / Krishnagiri
  {
    collegeName: 'Adhiyamaan College of Engineering',
    district: 'Hosur / Krishnagiri',
    location: 'Kumudepalli, Hosur',
    activeStatus: true
  },
  {
    collegeName: 'Er. Perumal Manimekalai College of Engineering',
    district: 'Hosur / Krishnagiri',
    location: 'Koneripalli, Hosur',
    activeStatus: true
  },
  {
    collegeName: 'Hosur Institute of Technology and Science',
    district: 'Hosur / Krishnagiri',
    location: 'Mallasandiram, Hosur',
    activeStatus: true
  },
  {
    collegeName: 'Government Arts and Science College, Hosur',
    district: 'Hosur / Krishnagiri',
    location: 'Barath Nagar, Hosur',
    activeStatus: true
  },
  {
    collegeName: 'M.G.R. College',
    district: 'Hosur / Krishnagiri',
    location: 'Dr. M.G.R. Nagar, Hosur',
    activeStatus: true
  },
  {
    collegeName: "St. Joseph's College of Arts and Science for Women",
    district: 'Hosur / Krishnagiri',
    location: 'Hosur',
    activeStatus: true
  },
  {
    collegeName: 'Government Arts and Science College, Thally',
    district: 'Hosur / Krishnagiri',
    location: 'Thally, Hosur Taluk',
    activeStatus: true
  },
  {
    collegeName: 'Adhiyamaan Polytechnic College',
    district: 'Hosur / Krishnagiri',
    location: 'Hosur',
    activeStatus: true
  },

  // Krishnagiri
  {
    collegeName: 'Government College of Engineering, Bargur',
    district: 'Krishnagiri',
    location: 'Bargur, Krishnagiri',
    activeStatus: true
  },
  {
    collegeName: 'P.S.V. College of Engineering and Technology',
    district: 'Krishnagiri',
    location: 'Elathagiri, Krishnagiri',
    activeStatus: true
  },
  {
    collegeName: 'Government Arts College for Men, Krishnagiri',
    district: 'Krishnagiri',
    location: 'Krishnagiri',
    activeStatus: true
  },
  {
    collegeName: 'Annai Sathiya Government Arts College for Women, Krishnagiri',
    district: 'Krishnagiri',
    location: 'Krishnagiri',
    activeStatus: true
  },
  {
    collegeName: 'Government Arts and Science College for Women, Bargur',
    district: 'Krishnagiri',
    location: 'Bargur, Krishnagiri',
    activeStatus: true
  },
  {
    collegeName: 'Government Polytechnic College, Krishnagiri',
    district: 'Krishnagiri',
    location: 'Kattinayanapalli, Krishnagiri',
    activeStatus: true
  },
  {
    collegeName: 'Government Polytechnic College, Uthangarai',
    district: 'Krishnagiri',
    location: 'Uthangarai, Krishnagiri',
    activeStatus: true
  },

  // Salem
  {
    collegeName: 'Government College of Engineering, Salem',
    district: 'Salem',
    location: 'Karuppur, Salem',
    activeStatus: true
  },
  {
    collegeName: 'Sona College of Technology',
    district: 'Salem',
    location: 'Salem',
    activeStatus: true
  },
  {
    collegeName: 'Knowledge Institute of Technology',
    district: 'Salem',
    location: 'Kakapalayam, Salem',
    activeStatus: true
  },
  {
    collegeName: 'Annapoorana Engineering College',
    district: 'Salem',
    location: 'Seeragapadi, Salem',
    activeStatus: true
  },
  {
    collegeName: 'A.V.S. Engineering College',
    district: 'Salem',
    location: 'Salem',
    activeStatus: true
  },
  {
    collegeName: 'AVS College of Technology',
    district: 'Salem',
    location: 'Attur Main Road, Salem',
    activeStatus: true
  },
  {
    collegeName: 'Dhirajlal Gandhi College of Technology',
    district: 'Salem',
    location: 'Omalur, Salem',
    activeStatus: true
  },
  {
    collegeName: "Narasu's Sarathy Institute of Technology",
    district: 'Salem',
    location: 'Poosaripatty, Salem',
    activeStatus: true
  },
  {
    collegeName: 'Sri Shanmugha College of Engineering and Technology',
    district: 'Salem',
    location: 'Sankari, Salem',
    activeStatus: true
  },
  {
    collegeName: 'The Kavery Engineering College',
    district: 'Salem',
    location: 'Mecheri, Salem',
    activeStatus: true
  },
  {
    collegeName: 'Salem College of Engineering and Technology',
    district: 'Salem',
    location: 'Salem',
    activeStatus: true
  },
  {
    collegeName: 'Government Arts College, Salem',
    district: 'Salem',
    location: 'Salem',
    activeStatus: true
  },
  {
    collegeName: 'Government Arts College for Women, Salem',
    district: 'Salem',
    location: 'Salem',
    activeStatus: true
  },
  {
    collegeName: 'Arignar Anna Government Arts College, Attur',
    district: 'Salem',
    location: 'Attur, Salem',
    activeStatus: true
  },
  {
    collegeName: 'Sri Sarada College for Women, Salem',
    district: 'Salem',
    location: 'Salem',
    activeStatus: true
  },
  {
    collegeName: 'AVS College of Arts and Science',
    district: 'Salem',
    location: 'Salem',
    activeStatus: true
  },
  {
    collegeName: 'Vysya College',
    district: 'Salem',
    location: 'Salem',
    activeStatus: true
  },
  {
    collegeName: 'Government Polytechnic College, Vanavasi',
    district: 'Salem',
    location: 'Vanavasi, Salem',
    activeStatus: true
  },

  // Dharmapuri
  {
    collegeName: 'Government College of Engineering, Dharmapuri',
    district: 'Dharmapuri',
    location: 'Chettikkarai, Dharmapuri',
    activeStatus: true
  },
  {
    collegeName: 'Jayalakshmi Institute of Technology',
    district: 'Dharmapuri',
    location: 'Thoppur, Dharmapuri',
    activeStatus: true
  },
  {
    collegeName: 'Jayam College of Engineering and Technology',
    district: 'Dharmapuri',
    location: 'Nallanur, Dharmapuri',
    activeStatus: true
  },
  {
    collegeName: 'Varuvan Vadivelan Institute of Technology',
    district: 'Dharmapuri',
    location: 'Gundalapatty, Dharmapuri',
    activeStatus: true
  },
  {
    collegeName: 'Shreenivasa Engineering College',
    district: 'Dharmapuri',
    location: 'Bommidi, Dharmapuri',
    activeStatus: true
  },
  {
    collegeName: 'Sapthagiri College of Engineering',
    district: 'Dharmapuri',
    location: 'Periyanahalli, Dharmapuri',
    activeStatus: true
  },
  {
    collegeName: 'Government Arts College, Dharmapuri',
    district: 'Dharmapuri',
    location: 'Dharmapuri',
    activeStatus: true
  },
  {
    collegeName: 'Government Arts and Science College for Women, Karimangalam',
    district: 'Dharmapuri',
    location: 'Karimangalam, Dharmapuri',
    activeStatus: true
  },
  {
    collegeName: 'Government Arts and Science College, Harur',
    district: 'Dharmapuri',
    location: 'Harur, Dharmapuri',
    activeStatus: true
  },
  {
    collegeName: 'Government Arts and Science College, Pappireddipatti',
    district: 'Dharmapuri',
    location: 'Pappireddipatti, Dharmapuri',
    activeStatus: true
  },
  {
    collegeName: 'Don Bosco College, Dharmapuri',
    district: 'Dharmapuri',
    location: 'Sogathur, Dharmapuri',
    activeStatus: true
  },
  {
    collegeName: 'Pee Gee Arts and Science College',
    district: 'Dharmapuri',
    location: 'Palacode, Dharmapuri',
    activeStatus: true
  },
  {
    collegeName: 'Government Polytechnic College, Dharmapuri',
    district: 'Dharmapuri',
    location: 'Boomandahalli, Dharmapuri',
    activeStatus: true
  }
];
