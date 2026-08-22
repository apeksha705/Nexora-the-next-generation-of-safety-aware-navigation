'use strict';

/**
 * NEXORA — Curated Location Directory
 * Real landmarks across India for route planning suggestions.
 * Used by GET /api/locations to power the frontend search dropdown.
 */

const LOCATIONS = [
  // ── New Delhi ──────────────────────────────────────────────────────────────
  { name: 'University North Gate',        city: 'New Delhi',  state: 'Delhi',          lat: 28.6139, lng: 77.2090, type: 'Campus'      },
  { name: 'Downtown Central Plaza',       city: 'New Delhi',  state: 'Delhi',          lat: 28.6353, lng: 77.2250, type: 'Landmark'    },
  { name: 'Connaught Place',              city: 'New Delhi',  state: 'Delhi',          lat: 28.6315, lng: 77.2167, type: 'Commercial'  },
  { name: 'India Gate',                   city: 'New Delhi',  state: 'Delhi',          lat: 28.6129, lng: 77.2295, type: 'Landmark'    },
  { name: 'New Delhi Railway Station',    city: 'New Delhi',  state: 'Delhi',          lat: 28.6422, lng: 77.2194, type: 'Station'     },
  { name: 'Hazrat Nizamuddin Station',    city: 'New Delhi',  state: 'Delhi',          lat: 28.5891, lng: 77.2507, type: 'Station'     },
  { name: 'Chandni Chowk',               city: 'New Delhi',  state: 'Delhi',          lat: 28.6506, lng: 77.2299, type: 'Market'      },
  { name: 'Lajpat Nagar',                city: 'New Delhi',  state: 'Delhi',          lat: 28.5677, lng: 77.2437, type: 'Market'      },
  { name: 'Karol Bagh',                  city: 'New Delhi',  state: 'Delhi',          lat: 28.6514, lng: 77.1907, type: 'Commercial'  },
  { name: 'Hauz Khas Village',           city: 'New Delhi',  state: 'Delhi',          lat: 28.5494, lng: 77.2001, type: 'Commercial'  },
  { name: 'Saket',                       city: 'New Delhi',  state: 'Delhi',          lat: 28.5244, lng: 77.2066, type: 'Residential' },
  { name: 'Nehru Place',                 city: 'New Delhi',  state: 'Delhi',          lat: 28.5494, lng: 77.2518, type: 'Commercial'  },
  { name: 'Qutub Minar',                 city: 'New Delhi',  state: 'Delhi',          lat: 28.5245, lng: 77.1855, type: 'Landmark'    },
  { name: 'Lodi Garden',                 city: 'New Delhi',  state: 'Delhi',          lat: 28.5931, lng: 77.2194, type: 'Park'        },
  { name: 'Vasant Kunj',                 city: 'New Delhi',  state: 'Delhi',          lat: 28.5218, lng: 77.1575, type: 'Residential' },
  { name: 'Dwarka Sector 21',            city: 'New Delhi',  state: 'Delhi',          lat: 28.5521, lng: 77.0588, type: 'Residential' },
  { name: 'Rohini Sector 3',             city: 'New Delhi',  state: 'Delhi',          lat: 28.7358, lng: 77.1070, type: 'Residential' },
  { name: 'Janakpuri',                   city: 'New Delhi',  state: 'Delhi',          lat: 28.6219, lng: 77.0822, type: 'Residential' },
  { name: 'Greater Kailash',             city: 'New Delhi',  state: 'Delhi',          lat: 28.5477, lng: 77.2411, type: 'Residential' },
  { name: 'Rajpath (Kartavya Path)',     city: 'New Delhi',  state: 'Delhi',          lat: 28.6124, lng: 77.2152, type: 'Landmark'    },

  // ── Noida / Gurgaon ────────────────────────────────────────────────────────
  { name: 'City Center Metro Station',   city: 'Noida',      state: 'Uttar Pradesh',  lat: 28.5355, lng: 77.3910, type: 'Station'     },
  { name: 'Tech Innovation Hub',         city: 'Noida',      state: 'Uttar Pradesh',  lat: 28.5480, lng: 77.4120, type: 'Commercial'  },
  { name: 'Sector 18 Noida',             city: 'Noida',      state: 'Uttar Pradesh',  lat: 28.5701, lng: 77.3219, type: 'Commercial'  },
  { name: 'Cyber Hub Gurgaon',           city: 'Gurgaon',    state: 'Haryana',        lat: 28.4949, lng: 77.0876, type: 'Commercial'  },
  { name: 'Golf Course Road',            city: 'Gurgaon',    state: 'Haryana',        lat: 28.4682, lng: 77.0973, type: 'Commercial'  },

  // ── Mumbai ─────────────────────────────────────────────────────────────────
  { name: 'Central Railway Terminal',    city: 'Mumbai',     state: 'Maharashtra',    lat: 19.0760, lng: 72.8777, type: 'Station'     },
  { name: 'Green Valley Heights',        city: 'Mumbai',     state: 'Maharashtra',    lat: 19.0550, lng: 72.8350, type: 'Residential' },
  { name: 'Chhatrapati Shivaji Terminus',city: 'Mumbai',     state: 'Maharashtra',    lat: 18.9402, lng: 72.8356, type: 'Station'     },
  { name: 'Bandra West',                 city: 'Mumbai',     state: 'Maharashtra',    lat: 19.0596, lng: 72.8295, type: 'Residential' },
  { name: 'Andheri East',                city: 'Mumbai',     state: 'Maharashtra',    lat: 19.1136, lng: 72.8697, type: 'Commercial'  },
  { name: 'Juhu Beach',                  city: 'Mumbai',     state: 'Maharashtra',    lat: 19.0989, lng: 72.8266, type: 'Landmark'    },
  { name: 'Powai',                       city: 'Mumbai',     state: 'Maharashtra',    lat: 19.1176, lng: 72.9060, type: 'Residential' },
  { name: 'Lower Parel',                 city: 'Mumbai',     state: 'Maharashtra',    lat: 18.9934, lng: 72.8302, type: 'Commercial'  },

  // ── Ahmedabad ──────────────────────────────────────────────────────────────
  { name: 'ISRO, Jodhpur Tekra',         city: 'Ahmedabad',  state: 'Gujarat',        lat: 23.0330, lng: 72.5680, type: 'Institution' },
  { name: 'Sardar Patel Stadium',        city: 'Ahmedabad',  state: 'Gujarat',        lat: 23.0465, lng: 72.5568, type: 'Landmark'    },
  { name: 'Manek Chowk',                 city: 'Ahmedabad',  state: 'Gujarat',        lat: 23.0258, lng: 72.5873, type: 'Market'      },
  { name: 'Law Garden',                  city: 'Ahmedabad',  state: 'Gujarat',        lat: 23.0340, lng: 72.5560, type: 'Park'        },
  { name: 'Kalupur Railway Station',     city: 'Ahmedabad',  state: 'Gujarat',        lat: 23.0280, lng: 72.5996, type: 'Station'     },
  { name: 'Gujarat University',          city: 'Ahmedabad',  state: 'Gujarat',        lat: 23.0354, lng: 72.5453, type: 'Campus'      },
  { name: 'Vastrapur Lake',              city: 'Ahmedabad',  state: 'Gujarat',        lat: 23.0435, lng: 72.5270, type: 'Park'        },
  { name: 'SG Highway Junction',         city: 'Ahmedabad',  state: 'Gujarat',        lat: 23.0423, lng: 72.5069, type: 'Transit'     },

  // ── Bangalore ──────────────────────────────────────────────────────────────
  { name: 'MG Road',                     city: 'Bangalore',  state: 'Karnataka',      lat: 12.9756, lng: 77.6097, type: 'Commercial'  },
  { name: 'Indiranagar',                 city: 'Bangalore',  state: 'Karnataka',      lat: 12.9784, lng: 77.6408, type: 'Residential' },
  { name: 'Electronic City',             city: 'Bangalore',  state: 'Karnataka',      lat: 12.8399, lng: 77.6770, type: 'Commercial'  },
  { name: 'Koramangala',                 city: 'Bangalore',  state: 'Karnataka',      lat: 12.9352, lng: 77.6245, type: 'Residential' },
  { name: 'Whitefield',                  city: 'Bangalore',  state: 'Karnataka',      lat: 12.9698, lng: 77.7500, type: 'Commercial'  },
  { name: 'Kempegowda Bus Station',      city: 'Bangalore',  state: 'Karnataka',      lat: 12.9775, lng: 77.5713, type: 'Station'     },

  // ── Hyderabad ──────────────────────────────────────────────────────────────
  { name: 'Charminar',                   city: 'Hyderabad',  state: 'Telangana',      lat: 17.3616, lng: 78.4747, type: 'Landmark'    },
  { name: 'HITEC City',                  city: 'Hyderabad',  state: 'Telangana',      lat: 17.4435, lng: 78.3772, type: 'Commercial'  },
  { name: 'Banjara Hills',               city: 'Hyderabad',  state: 'Telangana',      lat: 17.4126, lng: 78.4482, type: 'Residential' },
  { name: 'Secunderabad Station',        city: 'Hyderabad',  state: 'Telangana',      lat: 17.4399, lng: 78.4983, type: 'Station'     },

  // ── Bhopal ─────────────────────────────────────────────────────────────────
  { name: 'Habibganj Railway Station',   city: 'Bhopal',     state: 'Madhya Pradesh', lat: 23.2320, lng: 77.4380, type: 'Station'     },
  { name: 'Upper Lake (Bada Talab)',     city: 'Bhopal',     state: 'Madhya Pradesh', lat: 23.2499, lng: 77.3975, type: 'Landmark'    },
  { name: 'Van Vihar National Park',     city: 'Bhopal',     state: 'Madhya Pradesh', lat: 23.2390, lng: 77.3760, type: 'Park'        },
  { name: 'DB Mall',                     city: 'Bhopal',     state: 'Madhya Pradesh', lat: 23.2380, lng: 77.4340, type: 'Commercial'  },
  { name: 'Arera Colony',                city: 'Bhopal',     state: 'Madhya Pradesh', lat: 23.2156, lng: 77.4510, type: 'Residential' },

  // ── Indore ─────────────────────────────────────────────────────────────────
  { name: 'Indore Railway Station',      city: 'Indore',     state: 'Madhya Pradesh', lat: 22.7196, lng: 75.8577, type: 'Station'     },
  { name: 'Rajwada Palace',              city: 'Indore',     state: 'Madhya Pradesh', lat: 22.7186, lng: 75.8654, type: 'Landmark'    },
  { name: 'Vijay Nagar',                 city: 'Indore',     state: 'Madhya Pradesh', lat: 22.7425, lng: 75.8884, type: 'Commercial'  },
  { name: 'IIM Indore',                  city: 'Indore',     state: 'Madhya Pradesh', lat: 22.6782, lng: 75.9259, type: 'Campus'      },

  // ── Gwalior / Ujjain / Jabalpur ────────────────────────────────────────────
  { name: 'Gwalior Fort',                city: 'Gwalior',    state: 'Madhya Pradesh', lat: 26.2345, lng: 78.1731, type: 'Landmark'    },
  { name: 'Mahakaleshwar Temple',        city: 'Ujjain',     state: 'Madhya Pradesh', lat: 23.1828, lng: 75.7682, type: 'Landmark'    },
  { name: 'Bhedaghat Marble Rocks',      city: 'Jabalpur',   state: 'Madhya Pradesh', lat: 23.1500, lng: 79.8167, type: 'Landmark'    },
  { name: 'Jabalpur Junction',           city: 'Jabalpur',   state: 'Madhya Pradesh', lat: 23.1667, lng: 79.9347, type: 'Station'     },

  // ── Surat / Vadodara ───────────────────────────────────────────────────────
  { name: 'Surat Railway Station',       city: 'Surat',      state: 'Gujarat',        lat: 21.2062, lng: 72.8358, type: 'Station'     },
  { name: 'Dumas Beach',                 city: 'Surat',      state: 'Gujarat',        lat: 21.0947, lng: 72.7862, type: 'Landmark'    },
  { name: 'Laxmi Vilas Palace',          city: 'Vadodara',   state: 'Gujarat',        lat: 22.2965, lng: 73.1967, type: 'Landmark'    },
  { name: 'Vadodara Railway Station',    city: 'Vadodara',   state: 'Gujarat',        lat: 22.3119, lng: 73.1866, type: 'Station'     },
];

module.exports = LOCATIONS;
