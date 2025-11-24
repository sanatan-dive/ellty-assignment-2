// Simple test to verify database connection
require("dotenv/config");

async function testConnection() {
  console.log("Testing database connection...");
  console.log(
    "DATABASE_URL:",
    process.env.DATABASE_URL ? "SET ✓" : "NOT SET ✗"
  );

  try {
    const { prisma } = require("./lib/prisma");

    // Try to connect
    await prisma.$connect();
    console.log("✓ Database connection successful!");

    // Try a simple query
    const userCount = await prisma.user.count();
    console.log(`✓ Found ${userCount} users in database`);

    await prisma.$disconnect();
    console.log("✓ Disconnected successfully");
  } catch (error) {
    console.error("✗ Database connection failed:");
    console.error(error.message);
    process.exit(1);
  }
}

testConnection();
