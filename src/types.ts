export type Language = 'sw' | 'en';
export type Role = 'user' | 'admin';
export type Status = 'pending' | 'collected';

export interface User {
  username: string;
  password?: string;
  role: Role;
}

export type WasteType = 'Plastic' | 'Organic' | 'Metal' | 'Mixed' | 'Other';
export type Severity = 'Chini' | 'Wastani' | 'Kubwa' | 'Low' | 'Medium' | 'High';

export interface WasteReport {
  id: string;
  user: string;
  timestamp: number;
  location: string;
  lat?: number;
  lng?: number;
  wasteType: WasteType;
  description: string;
  severity: Severity;
  photo?: string; // base64 data URL
  status: Status;
}

export const TRANSLATIONS = {
  sw: {
    title: 'Taka Reporter TZ',
    subtitle: 'Ripoti na Simamia Taka Dar',
    home: 'Mwanzo',
    report: 'Ripoti',
    myReports: 'Ripoti Zangu',
    admin: 'Usimamizi',
    login: 'Ingia',
    register: 'Jisajili',
    logout: 'Ondoka',
    reportNow: 'Ripoti Taka Sasa',
    recentReports: 'Ripoti za Hivi Karibuni',
    noReports: 'Hakuna ripoti bado. Kuwa wa kwanza kuripoti!',
    location: 'Mahali',
    useGPS: 'Tumia Mahali Halisi',
    wasteType: 'Aina ya Taka',
    description: 'Maelezo',
    severity: 'Ukubwa wa Tatizo',
    photo: 'Picha',
    submit: 'Tuma Ripoti',
    success: 'Ripoti imetumwa! Asante kwa kuchangia usafi wa mtaa.',
    errorLocation: 'Lazima uweke mahali',
    errorType: 'Chagua aina ya taka',
    errorDesc: 'Weka maelezo kidogo',
    errorSeverity: 'Chagua ukubwa wa tatizo',
    clearAll: 'Futa Ripoti Zote',
    details: 'Maelezo Kamili',
    close: 'Funga',
    status: 'Hali',
    pending: 'Inasubiri',
    collected: 'Imekusanywa',
    total: 'Jumla',
    markCollected: 'Weka Imekusanywa',
    deleteReport: 'Futa Ripoti',
    deleteSuccess: 'Ripoti imefutwa!',
    confirmDelete: 'Una uhakika unataka kufuta ripoti hii?',
    username: 'Jina la Mtumiaji',
    password: 'Nywila',
    confirmPassword: 'Thibitisha Nywila',
    authError: 'Jina au Nywila si sahihi',
    passMismatch: 'Nywila hazilingani',
    userExists: 'Jina hili tayari linatumika',
    welcome: 'Karibu Taka Reporter TZ!',
    benefitsTitle: 'Kwanini Ripoti Taka Mapema?',
    benefits: [
      'Kuzuia magonjwa kama kipindupindu na homa ya matumbo.',
      'Kusaidia mtaa wako kuwa safi na wenye kuvutia.',
      'Kupunguza hatari ya mafuriko kwa kuzibua mitaro.',
      'Kuwapa wakusanyaji taarifa haraka maeneo yenye uhitaji.',
      'Pata pointi na zawadi hapo baadaye kwa kila ripoti.'
    ],
    types: {
      Plastic: 'Plastiki',
      Organic: 'Oganiki',
      Metal: 'Chuma',
      Mixed: 'Mchanganyiko',
      Other: 'Nyingine'
    },
    severities: {
      Chini: 'Chini',
      Wastani: 'Wastani',
      Kubwa: 'Kubwa'
    }
  },
  en: {
    title: 'Taka Reporter TZ',
    subtitle: 'Report & Manage Waste in Dar',
    home: 'Home',
    report: 'Report',
    myReports: 'My Reports',
    admin: 'Admin',
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    reportNow: 'Report Waste Now',
    recentReports: 'Recent Reports',
    noReports: 'No reports yet. Be the first to report!',
    location: 'Location',
    useGPS: 'Use Current Location',
    wasteType: 'Waste Type',
    description: 'Description',
    severity: 'Severity',
    photo: 'Photo',
    submit: 'Submit Report',
    success: 'Report submitted! Thank you for keeping the community clean.',
    errorLocation: 'Location is required',
    errorType: 'Please select waste type',
    errorDesc: 'Please provide a description',
    errorSeverity: 'Please select severity',
    clearAll: 'Clear All Reports',
    details: 'Full Details',
    close: 'Close',
    status: 'Status',
    pending: 'Pending',
    collected: 'Collected',
    total: 'Total',
    markCollected: 'Mark as Collected',
    deleteReport: 'Delete Report',
    deleteSuccess: 'Report deleted!',
    confirmDelete: 'Are you sure you want to delete this report?',
    username: 'Username',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    authError: 'Invalid username or password',
    passMismatch: 'Passwords do not match',
    userExists: 'Username already exists',
    welcome: 'Welcome to Taka Reporter TZ!',
    benefitsTitle: 'Why Report Waste Early?',
    benefits: [
      'Prevent diseases like cholera and typhoid.',
      'Keep your neighborhood clean and attractive.',
      'Reduce flood risks by keeping drains clear.',
      'Alert waste collectors quickly to needy areas.',
      'Earn points and rewards in the future for every report.'
    ],
    types: {
      Plastic: 'Plastic',
      Organic: 'Organic',
      Metal: 'Metal',
      Mixed: 'Mixed',
      Other: 'Other'
    },
    severities: {
      Chini: 'Low',
      Wastani: 'Medium',
      Kubwa: 'High'
    }
  }
};
