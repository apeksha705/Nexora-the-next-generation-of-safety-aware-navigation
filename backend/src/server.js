'use strict';

require('dotenv').config();

const app = require('./app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`[NEXORA] Backend running on port ${PORT}`);
  console.log(`[NEXORA] Mock routing: ${process.env.USE_MOCK_ROUTING === 'true' ? 'ENABLED' : 'DISABLED'}`);
  console.log(`[NEXORA] Allowed origin: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
});
