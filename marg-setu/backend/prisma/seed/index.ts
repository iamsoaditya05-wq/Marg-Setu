import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  await prisma.notification.deleteMany();
  await prisma.upvote.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.complaintUpdate.deleteMany();
  await prisma.complaint.deleteMany();
  await prisma.pollutionReport.deleteMany();
  await prisma.projectMilestone.deleteMany();
  await prisma.project.deleteMany();
  await prisma.trafficAlert.deleteMany();
  await prisma.department.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  const pw = await bcrypt.hash('Password123!', 12);

  const admin = await prisma.user.create({ data: { name: 'Admin User', email: 'admin@margsetu.in', password: pw, role: 'ADMIN', phone: '9876543210', ward: 'Administration', rewardPoints: 500 } });
  const officer = await prisma.user.create({ data: { name: 'Rajesh Sharma', email: 'officer@margsetu.in', password: pw, role: 'MUNICIPAL_OFFICER', phone: '9876543211', ward: 'Ward 1', rewardPoints: 200 } });
  const contractor = await prisma.user.create({ data: { name: 'Priya Construction Co.', email: 'contractor@margsetu.in', password: pw, role: 'CONTRACTOR', phone: '9876543212', rewardPoints: 100 } });
  const citizen1 = await prisma.user.create({ data: { name: 'Amit Verma', email: 'citizen@margsetu.in', password: pw, role: 'CITIZEN', phone: '9876543213', ward: 'Ward 5', rewardPoints: 350 } });
  const citizen2 = await prisma.user.create({ data: { name: 'Sunita Patel', email: 'sunita@margsetu.in', password: pw, role: 'CITIZEN', phone: '9876543214', ward: 'Ward 3', rewardPoints: 120 } });

  console.log('✅ Users created');

  await prisma.department.createMany({ data: [
    { name: 'Roads & Highways', description: 'Manages road construction and maintenance', headName: 'D.K. Mishra' },
    { name: 'Drainage & Sewerage', description: 'Manages drainage systems', headName: 'P.L. Tiwari' },
    { name: 'Traffic Management', description: 'Traffic control and diversions', headName: 'R.K. Singh' },
    { name: 'Environment & Pollution', description: 'Monitors pollution levels', headName: 'A.K. Gupta' },
    { name: 'Water Supply', description: 'Water distribution management', headName: 'S.R. Pandey' },
  ]});

  console.log('✅ Departments created');

  await prisma.complaint.createMany({ data: [
    { title: 'Large Pothole on DB City Road', description: 'A dangerous pothole near DB City mall causing accidents. Needs urgent repair.', category: 'POTHOLE', severity: 'CRITICAL', priority: 'EMERGENCY', status: 'VERIFIED', latitude: 23.2318, longitude: 77.4373, address: 'DB City Mall Road, Bhopal', ward: 'Ward 7', aiScore: 0.94, upvoteCount: 47, userId: citizen1.id, assignedTo: officer.id },
    { title: 'Road Damage after BRTS Construction', description: 'Road surface completely damaged due to BRTS construction work on Hamidia Road.', category: 'DAMAGED_ROAD', severity: 'HIGH', priority: 'HIGH', status: 'IN_PROGRESS', latitude: 23.2687, longitude: 77.4012, address: 'Hamidia Road, near Civil Hospital', ward: 'Ward 2', aiScore: 0.87, upvoteCount: 89, userId: citizen2.id, assignedTo: officer.id },
    { title: 'Waterlogging at Bittan Market', description: 'Severe waterlogging at Bittan Market junction. Drainage completely blocked.', category: 'WATERLOGGING', severity: 'HIGH', priority: 'HIGH', status: 'ASSIGNED', latitude: 23.2193, longitude: 77.4377, address: 'Bittan Market, Bhopal', ward: 'Ward 10', aiScore: 0.78, upvoteCount: 34, userId: citizen1.id },
    { title: 'Construction Debris Blocking TT Nagar Road', description: 'Construction material dumped on main road. Traffic disrupted.', category: 'CONSTRUCTION_BLOCKAGE', severity: 'MEDIUM', priority: 'MEDIUM', status: 'PENDING', latitude: 23.2365, longitude: 77.3987, address: 'TT Nagar Main Road, Bhopal', ward: 'Ward 4', aiScore: 0.72, upvoteCount: 21, userId: citizen2.id },
    { title: 'Broken Drainage on MP Nagar', description: 'Open drainage causing foul smell and health hazard on Zone-1 MP Nagar.', category: 'BROKEN_DRAINAGE', severity: 'MEDIUM', priority: 'MEDIUM', status: 'RESOLVED', latitude: 23.2273, longitude: 77.4348, address: 'MP Nagar Zone-1, Bhopal', ward: 'Ward 8', aiScore: 0.65, upvoteCount: 15, resolvedAt: new Date(), userId: citizen1.id, assignedTo: officer.id },
    { title: 'Road Closure near Roshanpura', description: 'Complete road closure due to ongoing metro construction work at Roshanpura.', category: 'ROAD_CLOSURE', severity: 'HIGH', priority: 'HIGH', status: 'VERIFIED', latitude: 23.2556, longitude: 77.4023, address: 'Roshanpura Square, Bhopal', ward: 'Ward 1', aiScore: 0.91, upvoteCount: 63, userId: citizen2.id, assignedTo: officer.id },
    { title: 'Pothole Cluster on Kolar Road', description: 'Multiple potholes on Kolar Road near petrol pump, very dangerous at night.', category: 'POTHOLE', severity: 'HIGH', priority: 'HIGH', status: 'PENDING', latitude: 23.1942, longitude: 77.4531, address: 'Kolar Road, Bhopal', ward: 'Ward 5', aiScore: 0.80, upvoteCount: 52, userId: citizen1.id },
    { title: 'Streetlight Out - Arera Colony', description: 'Streetlights not working for 3 days creating safety issues.', category: 'STREETLIGHT', severity: 'MEDIUM', priority: 'MEDIUM', status: 'PENDING', latitude: 23.2150, longitude: 77.4290, address: 'Arera Colony Sector E, Bhopal', ward: 'Ward 4', upvoteCount: 18, userId: citizen2.id },
  ]});

  console.log('✅ Complaints created');

  const proj1 = await prisma.project.create({ data: { projectName: 'BRTS Corridor Expansion Phase-2', description: 'Extension of Bus Rapid Transit System from Hamidia Road to New Market', contractor: 'L&T Infrastructure Ltd.', contractorContact: '9800000001', budget: 45000000, startDate: new Date('2024-01-15'), endDate: new Date('2025-06-30'), progress: 68, status: 'IN_PROGRESS', latitude: 23.2687, longitude: 77.4012, address: 'Hamidia Road to New Market, Bhopal', ward: 'Ward 2' }});
  await prisma.projectMilestone.createMany({ data: [
    { projectId: proj1.id, title: 'Foundation Work', dueDate: new Date('2024-03-31'), completed: true, completedAt: new Date('2024-03-28') },
    { projectId: proj1.id, title: 'Road Base Preparation', dueDate: new Date('2024-06-30'), completed: true, completedAt: new Date('2024-06-25') },
    { projectId: proj1.id, title: 'BRTS Lane Marking', dueDate: new Date('2024-09-30'), completed: true, completedAt: new Date('2024-09-20') },
    { projectId: proj1.id, title: 'Bus Shelter Construction', dueDate: new Date('2024-12-31'), completed: false },
    { projectId: proj1.id, title: 'Final Inspection & Handover', dueDate: new Date('2025-06-30'), completed: false },
  ]});

  const proj2 = await prisma.project.create({ data: { projectName: 'Smart Road Repair - Ward 5', description: 'Complete resurfacing of damaged roads in Ward 5 using polymer modified bitumen', contractor: 'Priya Construction Co.', budget: 8500000, startDate: new Date('2024-11-01'), endDate: new Date('2025-03-31'), progress: 45, status: 'IN_PROGRESS', latitude: 23.2200, longitude: 77.4400, address: 'Ward 5, Bhopal', ward: 'Ward 5' }});
  const proj3 = await prisma.project.create({ data: { projectName: 'Drainage Modernization - MP Nagar', description: 'Underground stormwater drainage system upgrade for MP Nagar Zone 1 & 2', contractor: 'Bhopal Infrastructure Pvt Ltd', budget: 22000000, startDate: new Date('2025-02-01'), endDate: new Date('2025-08-31'), progress: 15, status: 'IN_PROGRESS', latitude: 23.2273, longitude: 77.4348, address: 'MP Nagar Zone 1 & 2, Bhopal', ward: 'Ward 8' }});
  const proj4 = await prisma.project.create({ data: { projectName: 'Govindpura Ring Road Widening', description: 'Widening of Govindpura Ring Road from 2-lane to 4-lane for industrial traffic', contractor: 'Madhya Pradesh Road Corp.', budget: 67000000, startDate: new Date('2025-03-01'), endDate: new Date('2026-02-28'), progress: 8, status: 'IN_PROGRESS', latitude: 23.2780, longitude: 77.4620, address: 'Govindpura, Bhopal', ward: 'Ward 11' }});

  console.log('✅ Projects created');

  await prisma.pollutionReport.createMany({ data: [
    { type: 'CONSTRUCTION', latitude: 23.2687, longitude: 77.4012, address: 'Hamidia Road Construction Zone', ward: 'Ward 2', aqiLevel: 185, pm25: 95.4, pm10: 145.2, co2: 820.0, notes: 'Heavy dust from BRTS construction', status: 'ACTIVE', userId: citizen1.id },
    { type: 'DUST', latitude: 23.2556, longitude: 77.4023, address: 'Roshanpura Metro Construction', ward: 'Ward 1', aqiLevel: 220, pm25: 120.6, pm10: 189.3, co2: 950.0, notes: 'Severe dust pollution from metro work', status: 'ACTIVE', userId: citizen2.id },
    { type: 'GARBAGE_BURNING', latitude: 23.2193, longitude: 77.4377, address: 'Bittan Market Area', ward: 'Ward 10', aqiLevel: 310, pm25: 178.9, pm10: 234.5, co2: 1200.0, notes: 'Garbage burning near market', status: 'ACTIVE', userId: citizen1.id },
    { type: 'VEHICLE_EMISSION', latitude: 23.2365, longitude: 77.3987, address: 'TT Nagar Square', ward: 'Ward 4', aqiLevel: 142, pm25: 72.1, pm10: 108.4, co2: 640.0, notes: 'High vehicle congestion causing pollution', status: 'ACTIVE', userId: citizen2.id },
  ]});

  console.log('✅ Pollution reports created');

  await prisma.trafficAlert.createMany({ data: [
    { title: 'Road Closed - Metro Construction', description: 'Roshanpura to Board Office road closed for metro pillar work', latitude: 23.2556, longitude: 77.4023, address: 'Roshanpura Square', severity: 'HIGH', isActive: true, endsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    { title: 'Traffic Diversion - Hamidia Road', description: 'BRTS construction causing single-lane traffic on Hamidia Road', latitude: 23.2687, longitude: 77.4012, address: 'Hamidia Road', severity: 'MEDIUM', isActive: true, endsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
    { title: 'Pothole Warning - DB City Road', description: 'Multiple potholes reported. Drive carefully.', latitude: 23.2318, longitude: 77.4373, address: 'DB City Mall Road', severity: 'CRITICAL', isActive: true },
    { title: 'Road Closure - Govindpura Industrial Area', description: 'Ring road widening underway, heavy machinery present', latitude: 23.2780, longitude: 77.4620, address: 'Govindpura Ring Road', severity: 'HIGH', isActive: true, endsAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) },
  ]});

  console.log('✅ Traffic alerts created');

  await prisma.notification.createMany({ data: [
    { userId: citizen1.id, title: 'Complaint Verified ✅', message: 'Your complaint about pothole at DB City Road has been verified by the municipal officer.', type: 'COMPLAINT_UPDATE', readStatus: false },
    { userId: citizen1.id, title: 'Road Closure Alert 🚫', message: 'Road closure near Roshanpura Square. Please use alternate routes via TT Nagar.', type: 'TRAFFIC_ALERT', readStatus: false },
    { userId: citizen1.id, title: 'Reward Points Earned ⭐', message: 'You earned 10 points for reporting a new issue. Keep it up!', type: 'INFO', readStatus: true },
    { userId: citizen2.id, title: 'Complaint In Progress 🔧', message: 'Repair work for Hamidia Road damage has started. Expected completion in 7 days.', type: 'COMPLAINT_UPDATE', readStatus: true },
    { userId: officer.id, title: 'New Complaint Submitted', message: 'Pothole Cluster on Kolar Road reported by Amit Verma. 52 upvotes. Requires urgent attention.', type: 'NEW_COMPLAINT', readStatus: false },
    { userId: admin.id, title: 'System Report', message: 'Daily summary: 8 complaints active, 1 resolved today, 4 projects in progress.', type: 'INFO', readStatus: false },
  ]});

  console.log('✅ Notifications created');
  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📋 Test Credentials:');
  console.log('   Admin:      admin@margsetu.in    / Password123!');
  console.log('   Officer:    officer@margsetu.in  / Password123!');
  console.log('   Contractor: contractor@margsetu.in / Password123!');
  console.log('   Citizen:    citizen@margsetu.in  / Password123!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
