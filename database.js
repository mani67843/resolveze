const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'resolvezee',
  password: 'postgre',
  port: 5432,
});

module.exports = pool;

function generateTicketID() {
  return "TIC" + Math.floor(100000 + Math.random() * 900000);
}
