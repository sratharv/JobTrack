// Run:  npm run seed   -> creates a demo user + sample applications
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Application = require('./models/Application');

const daysAgo = (n) => new Date(Date.now() - n * 86400000);
const daysAhead = (n) => new Date(Date.now() + n * 86400000);

async function seed() {
  await connectDB();
  await User.deleteOne({ email: 'demo@example.com' });
  const user = await User.create({ name: 'Demo Student', email: 'demo@example.com', password: 'demo123' });
  await Application.deleteMany({ user: user._id });

  const rows = [
    { company: 'Google', role: 'Software Engineering Intern', location: 'Bengaluru', jobType: 'Internship', status: 'Interview', appliedDate: daysAgo(12), interviewDate: daysAhead(3), salary: '80k/month' },
    { company: 'Microsoft', role: 'SDE Intern', location: 'Hyderabad', jobType: 'Internship', status: 'Applied', appliedDate: daysAgo(5), interviewDate: daysAhead(9) },
    { company: 'Infosys', role: 'Systems Engineer', location: 'Pune', jobType: 'Full-time', status: 'Offer', appliedDate: daysAgo(40), salary: '4.5 LPA', notes: 'Offer letter received, reply by month end.' },
    { company: 'TCS', role: 'Digital Developer', location: 'Noida', jobType: 'Full-time', status: 'Rejected', appliedDate: daysAgo(55) },
    { company: 'Razorpay', role: 'Backend Intern', location: 'Bengaluru', jobType: 'Internship', status: 'Applied', appliedDate: daysAgo(3), jobLink: 'https://razorpay.com/jobs' },
    { company: 'Zomato', role: 'Full Stack Developer', location: 'Gurugram', jobType: 'Full-time', status: 'Wishlist', appliedDate: daysAgo(1) },
    { company: 'Paytm', role: 'MERN Stack Intern', location: 'Noida', jobType: 'Internship', status: 'Interview', appliedDate: daysAgo(20), interviewDate: daysAhead(1) },
    { company: 'Flipkart', role: 'Data Analyst Intern', location: 'Bengaluru', jobType: 'Internship', status: 'Rejected', appliedDate: daysAgo(70) },
    { company: 'Wipro', role: 'Project Engineer', location: 'Chennai', jobType: 'Full-time', status: 'Applied', appliedDate: daysAgo(8) },
    { company: 'Swiggy', role: 'Frontend Developer', location: 'Remote', jobType: 'Contract', status: 'Wishlist', appliedDate: daysAgo(2) }
  ];
  for (const r of rows) await Application.create({ ...r, user: user._id }); // create one by one so hooks run

  console.log('Seeded! Login with  demo@example.com  /  demo123');
  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
