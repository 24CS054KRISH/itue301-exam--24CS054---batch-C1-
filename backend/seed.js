require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Doctor.deleteMany({});
    const doctors = await Doctor.insertMany([
      {
        name: 'Dr. Aarav Mehta',
        specialization: 'Cardiologist',
        consultationFee: 500,
        isAvailable: true,
      },
      {
        name: 'Dr. Priya Patel',
        specialization: 'Dermatologist',
        consultationFee: 400,
        isAvailable: true,
      },
      {
        name: 'Dr. Rohan Shah',
        specialization: 'Orthopedic',
        consultationFee: 600,
        isAvailable: false,
      },
    ]);
    console.log(`Seeded ${doctors.length} doctors.`);

    const existingDoctorUser = await User.findOne({ email: 'doctor@medislot.com' });
    if (!existingDoctorUser) {
      const hashedPassword = await bcrypt.hash('doctor123', 10);
      await User.create({
        name: 'Dr. Aarav Mehta',
        email: 'doctor@medislot.com',
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      });
      console.log('Seeded doctor user: doctor@medislot.com / doctor123');
    }

    await mongoose.disconnect();
    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seed();
