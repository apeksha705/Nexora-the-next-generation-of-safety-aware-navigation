'use strict';

/**
 * NEXORA — Curated Location Directory
 * Real landmarks from Gujarat and Madhya Pradesh used in seeded routes.
 * Used by GET /api/locations to power the frontend search suggestions.
 */

const LOCATIONS = [
  // ── Ahmedabad ──────────────────────────────────────────────────────────────
  { name: 'ISRO, Jodhpur Tekra',         city: 'Ahmedabad', state: 'Gujarat',        lat: 23.0330, lng: 72.5680, type: 'Institution' },
  { name: 'Sardar Patel Stadium',         city: 'Ahmedabad', state: 'Gujarat',        lat: 23.0465, lng: 72.5568, type: 'Landmark'    },
  { name: 'Manek Chowk',                  city: 'Ahmedabad', state: 'Gujarat',        lat: 23.0258, lng: 72.5873, type: 'Market'      },
  { name: 'Law Garden',                   city: 'Ahmedabad', state: 'Gujarat',        lat: 23.0340, lng: 72.5560, type: 'Park'        },
  { name: 'Kalupur Railway Station',      city: 'Ahmedabad', state: 'Gujarat',        lat: 23.0280, lng: 72.5996, type: 'Station'     },
  { name: 'Bhadra Fort',                  city: 'Ahmedabad', state: 'Gujarat',        lat: 23.0232, lng: 72.5833, type: 'Landmark'    },
  { name: 'SG Highway Junction',          city: 'Ahmedabad', state: 'Gujarat',        lat: 23.0423, lng: 72.5069, type: 'Transit'     },
  { name: 'Bodakdev',                     city: 'Ahmedabad', state: 'Gujarat',        lat: 23.0530, lng: 72.5199, type: 'Residential' },
  { name: 'Ellis Bridge',                 city: 'Ahmedabad', state: 'Gujarat',        lat: 23.0225, lng: 72.5714, type: 'Landmark'    },
  { name: 'Navrangpura',                  city: 'Ahmedabad', state: 'Gujarat',        lat: 23.0395, lng: 72.5660, type: 'Commercial'  },
  { name: 'Satellite Road',               city: 'Ahmedabad', state: 'Gujarat',        lat: 23.0290, lng: 72.5150, type: 'Transit'     },
  { name: 'Vastrapur Lake',               city: 'Ahmedabad', state: 'Gujarat',        lat: 23.0435, lng: 72.5270, type: 'Park'        },
  { name: 'Gujarat University',           city: 'Ahmedabad', state: 'Gujarat',        lat: 23.0354, lng: 72.5453, type: 'Campus'      },
  { name: 'Paldi',                        city: 'Ahmedabad', state: 'Gujarat',        lat: 23.0118, lng: 72.5600, type: 'Residential' },
  { name: 'GIFT City',                    city: 'Gandhinagar', state: 'Gujarat',      lat: 23.1627, lng: 72.6801, type: 'Commercial'  },

  // ── Gandhinagar ────────────────────────────────────────────────────────────
  { name: 'Gandhinagar Sector 11',        city: 'Gandhinagar', state: 'Gujarat',      lat: 23.2156, lng: 72.6369, type: 'Residential' },
  { name: 'Gandhinagar Secretariat',      city: 'Gandhinagar', state: 'Gujarat',      lat: 23.2156, lng: 72.6369, type: 'Government'  },
  { name: 'Indroda Nature Park',          city: 'Gandhinagar', state: 'Gujarat',      lat: 23.1852, lng: 72.6523, type: 'Park'        },
  { name: 'Gandhinagar Sector 21',        city: 'Gandhinagar', state: 'Gujarat',      lat: 23.2197, lng: 72.6504, type: 'Residential' },
  { name: 'Adalaj Stepwell',              city: 'Adalaj',      state: 'Gujarat',      lat: 23.1678, lng: 72.5815, type: 'Landmark'    },

  // ── Surat ──────────────────────────────────────────────────────────────────
  { name: 'Surat Railway Station',        city: 'Surat',       state: 'Gujarat',      lat: 21.2062, lng: 72.8358, type: 'Station'     },
  { name: 'Ring Road Textile Market',     city: 'Surat',       state: 'Gujarat',      lat: 21.1980, lng: 72.8130, type: 'Market'      },
  { name: 'Dumas Beach',                  city: 'Surat',       state: 'Gujarat',      lat: 21.0947, lng: 72.7862, type: 'Landmark'    },
  { name: 'Adajan',                       city: 'Surat',       state: 'Gujarat',      lat: 21.1789, lng: 72.7927, type: 'Residential' },
  { name: 'Vesu',                         city: 'Surat',       state: 'Gujarat',      lat: 21.1540, lng: 72.7693, type: 'Residential' },
  { name: 'Pal Road',                     city: 'Surat',       state: 'Gujarat',      lat: 21.1710, lng: 72.7820, type: 'Transit'     },

  // ── Vadodara ───────────────────────────────────────────────────────────────
  { name: 'Vadodara Railway Station',     city: 'Vadodara',    state: 'Gujarat',      lat: 22.3119, lng: 73.1866, type: 'Station'     },
  { name: 'Laxmi Vilas Palace',           city: 'Vadodara',    state: 'Gujarat',      lat: 22.2965, lng: 73.1967, type: 'Landmark'    },
  { name: 'Alkapuri',                     city: 'Vadodara',    state: 'Gujarat',      lat: 22.3144, lng: 73.1816, type: 'Commercial'  },
  { name: 'Fatehgunj',                    city: 'Vadodara',    state: 'Gujarat',      lat: 22.3285, lng: 73.1780, type: 'Residential' },
  { name: 'Manjalpur',                    city: 'Vadodara',    state: 'Gujarat',      lat: 22.2675, lng: 73.1943, type: 'Residential' },
  { name: 'Old Padra Road',               city: 'Vadodara',    state: 'Gujarat',      lat: 22.2990, lng: 73.1750, type: 'Transit'     },

  // ── Rajkot ─────────────────────────────────────────────────────────────────
  { name: 'Rajkot Railway Station',       city: 'Rajkot',      state: 'Gujarat',      lat: 22.3072, lng: 70.7990, type: 'Station'     },
  { name: 'Race Course Road',             city: 'Rajkot',      state: 'Gujarat',      lat: 22.2952, lng: 70.7829, type: 'Landmark'    },
  { name: 'Aji Dam',                      city: 'Rajkot',      state: 'Gujarat',      lat: 22.3191, lng: 70.7694, type: 'Landmark'    },
  { name: 'Mavdi',                        city: 'Rajkot',      state: 'Gujarat',      lat: 22.2870, lng: 70.7560, type: 'Residential' },

  // ── Anand & Bhavnagar ──────────────────────────────────────────────────────
  { name: 'Anand Railway Station',        city: 'Anand',       state: 'Gujarat',      lat: 22.5645, lng: 72.9289, type: 'Station'     },
  { name: 'NDDB Headquarters',            city: 'Anand',       state: 'Gujarat',      lat: 22.5489, lng: 72.9452, type: 'Institution' },
  { name: 'Bhavnagar Airport',            city: 'Bhavnagar',   state: 'Gujarat',      lat: 21.7522, lng: 72.1852, type: 'Transit'     },
  { name: 'Takhteshwar Temple',           city: 'Bhavnagar',   state: 'Gujarat',      lat: 21.7644, lng: 72.1519, type: 'Landmark'    },

  // ── Bhopal ─────────────────────────────────────────────────────────────────
  { name: 'Habibganj Railway Station',    city: 'Bhopal',      state: 'Madhya Pradesh', lat: 23.2320, lng: 77.4380, type: 'Station'     },
  { name: 'New Market',                   city: 'Bhopal',      state: 'Madhya Pradesh', lat: 23.2340, lng: 77.4200, type: 'Market'      },
  { name: 'Upper Lake (Bada Talab)',      city: 'Bhopal',      state: 'Madhya Pradesh', lat: 23.2499, lng: 77.3975, type: 'Landmark'    },
  { name: 'Van Vihar National Park',      city: 'Bhopal',      state: 'Madhya Pradesh', lat: 23.2390, lng: 77.3760, type: 'Park'        },
  { name: 'Bhopal Junction',             city: 'Bhopal',      state: 'Madhya Pradesh', lat: 23.2689, lng: 77.4012, type: 'Station'     },
  { name: 'DB Mall',                      city: 'Bhopal',      state: 'Madhya Pradesh', lat: 23.2380, lng: 77.4340, type: 'Commercial'  },
  { name: 'MP Nagar Zone II',             city: 'Bhopal',      state: 'Madhya Pradesh', lat: 23.2295, lng: 77.4390, type: 'Commercial'  },
  { name: 'Arera Colony',                 city: 'Bhopal',      state: 'Madhya Pradesh', lat: 23.2156, lng: 77.4510, type: 'Residential' },
  { name: 'TT Nagar',                     city: 'Bhopal',      state: 'Madhya Pradesh', lat: 23.2440, lng: 77.4129, type: 'Residential' },
  { name: 'Shyamla Hills',                city: 'Bhopal',      state: 'Madhya Pradesh', lat: 23.2560, lng: 77.4040, type: 'Park'        },
  { name: 'Karond Square',                city: 'Bhopal',      state: 'Madhya Pradesh', lat: 23.2780, lng: 77.3850, type: 'Transit'     },
  { name: 'Bairagarh',                    city: 'Bhopal',      state: 'Madhya Pradesh', lat: 23.2892, lng: 77.3512, type: 'Residential' },

  // ── Indore ─────────────────────────────────────────────────────────────────
  { name: 'Indore Railway Station',       city: 'Indore',      state: 'Madhya Pradesh', lat: 22.7196, lng: 75.8577, type: 'Station'     },
  { name: 'Sarafa Bazaar',                city: 'Indore',      state: 'Madhya Pradesh', lat: 22.7178, lng: 75.8673, type: 'Market'      },
  { name: 'Rajwada Palace',               city: 'Indore',      state: 'Madhya Pradesh', lat: 22.7186, lng: 75.8654, type: 'Landmark'    },
  { name: 'Treasure Island Mall',         city: 'Indore',      state: 'Madhya Pradesh', lat: 22.7276, lng: 75.8802, type: 'Commercial'  },
  { name: 'IIM Indore',                   city: 'Indore',      state: 'Madhya Pradesh', lat: 22.6782, lng: 75.9259, type: 'Campus'      },
  { name: 'Vijay Nagar',                  city: 'Indore',      state: 'Madhya Pradesh', lat: 22.7425, lng: 75.8884, type: 'Commercial'  },
  { name: 'Palasia Square',               city: 'Indore',      state: 'Madhya Pradesh', lat: 22.7268, lng: 75.8802, type: 'Transit'     },
  { name: 'Scheme 78',                    city: 'Indore',      state: 'Madhya Pradesh', lat: 22.7102, lng: 75.9125, type: 'Residential' },
  { name: 'Nipania',                      city: 'Indore',      state: 'Madhya Pradesh', lat: 22.7560, lng: 75.9350, type: 'Residential' },
  { name: 'Super Corridor',               city: 'Indore',      state: 'Madhya Pradesh', lat: 22.8015, lng: 75.9632, type: 'Commercial'  },
  { name: 'Bhanwarkuan',                  city: 'Indore',      state: 'Madhya Pradesh', lat: 22.6990, lng: 75.8620, type: 'Residential' },

  // ── Jabalpur ────────────────────────────────────────────────────────────────
  { name: 'Jabalpur Junction',            city: 'Jabalpur',    state: 'Madhya Pradesh', lat: 23.1667, lng: 79.9347, type: 'Station'     },
  { name: 'Bhedaghat Marble Rocks',       city: 'Jabalpur',    state: 'Madhya Pradesh', lat: 23.1500, lng: 79.8167, type: 'Landmark'    },
  { name: 'Madan Mahal Fort',             city: 'Jabalpur',    state: 'Madhya Pradesh', lat: 23.1760, lng: 79.9250, type: 'Landmark'    },
  { name: 'Duma Bazaar',                  city: 'Jabalpur',    state: 'Madhya Pradesh', lat: 23.1620, lng: 79.9410, type: 'Market'      },
  { name: 'Napier Town',                  city: 'Jabalpur',    state: 'Madhya Pradesh', lat: 23.1640, lng: 79.9510, type: 'Residential' },
  { name: 'Wright Town',                  city: 'Jabalpur',    state: 'Madhya Pradesh', lat: 23.1750, lng: 79.9640, type: 'Residential' },

  // ── Gwalior ─────────────────────────────────────────────────────────────────
  { name: 'Gwalior Fort',                 city: 'Gwalior',     state: 'Madhya Pradesh', lat: 26.2345, lng: 78.1731, type: 'Landmark'    },
  { name: 'Jai Vilas Palace',             city: 'Gwalior',     state: 'Madhya Pradesh', lat: 26.2124, lng: 78.1879, type: 'Landmark'    },
  { name: 'Gwalior Railway Station',      city: 'Gwalior',     state: 'Madhya Pradesh', lat: 26.2197, lng: 78.1830, type: 'Station'     },
  { name: 'Morar',                        city: 'Gwalior',     state: 'Madhya Pradesh', lat: 26.2048, lng: 78.2253, type: 'Residential' },
  { name: 'Lashkar',                      city: 'Gwalior',     state: 'Madhya Pradesh', lat: 26.2124, lng: 78.1782, type: 'Commercial'  },
  { name: 'Thatipur',                     city: 'Gwalior',     state: 'Madhya Pradesh', lat: 26.2450, lng: 78.2010, type: 'Residential' },

  // ── Ujjain ──────────────────────────────────────────────────────────────────
  { name: 'Mahakaleshwar Temple',         city: 'Ujjain',      state: 'Madhya Pradesh', lat: 23.1828, lng: 75.7682, type: 'Landmark'    },
  { name: 'Ujjain Junction',              city: 'Ujjain',      state: 'Madhya Pradesh', lat: 23.1844, lng: 75.7850, type: 'Station'     },
  { name: 'Ram Ghat',                     city: 'Ujjain',      state: 'Madhya Pradesh', lat: 23.1790, lng: 75.7649, type: 'Landmark'    },
  { name: 'Freeganj',                     city: 'Ujjain',      state: 'Madhya Pradesh', lat: 23.1893, lng: 75.7760, type: 'Market'      },

  // ── Other MP Cities ─────────────────────────────────────────────────────────
  { name: 'Rewa Fort',                    city: 'Rewa',        state: 'Madhya Pradesh', lat: 24.5370, lng: 81.2970, type: 'Landmark'    },
  { name: 'Rewa Railway Station',         city: 'Rewa',        state: 'Madhya Pradesh', lat: 24.5252, lng: 81.3020, type: 'Station'     },
  { name: 'Dr Hari Singh Gour University',city: 'Sagar',       state: 'Madhya Pradesh', lat: 23.8388, lng: 78.7378, type: 'Campus'      },
  { name: 'Makronia',                     city: 'Sagar',       state: 'Madhya Pradesh', lat: 23.8121, lng: 78.7512, type: 'Residential' },
  { name: 'Satna Railway Station',        city: 'Satna',       state: 'Madhya Pradesh', lat: 24.5880, lng: 80.8319, type: 'Station'     },
  { name: 'Chitrakoot Dham',              city: 'Satna',       state: 'Madhya Pradesh', lat: 24.8720, lng: 80.8990, type: 'Landmark'    },
  { name: 'Dewas Industrial Area',        city: 'Dewas',       state: 'Madhya Pradesh', lat: 22.9623, lng: 76.0508, type: 'Industrial'  },
  { name: 'Mata Tekri Temple',            city: 'Dewas',       state: 'Madhya Pradesh', lat: 22.9690, lng: 76.0562, type: 'Landmark'    },
];

module.exports = LOCATIONS;
