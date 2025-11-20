const jwt = require('jsonwebtoken');

const payload = {
  userId: 1,
  email: 'juan@test.com',
  role: 'player'
};

const secret = 'supersecretkey123'; // Debe coincidir con JWT_SECRET en .env
const token = jwt.sign(payload, secret, { expiresIn: '24h' });

console.log('JWT Token:');
console.log(token);
console.log('\nExpira en: 24 horas');