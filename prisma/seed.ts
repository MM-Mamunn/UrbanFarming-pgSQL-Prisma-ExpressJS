import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clean existing data
  await prisma.order.deleteMany();
  await prisma.communityPost.deleteMany();
  await prisma.plant.deleteMany();
  await prisma.sustainabilityCert.deleteMany();
  await prisma.produce.deleteMany();
  await prisma.rentalSpace.deleteMany();
  await prisma.vendorProfile.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash("password123", 10);

  // Create Admin
  const admin = await prisma.user.create({
    data: { name: "Admin User", email: "admin@urbanfarm.com", password, role: "ADMIN" },
  });
  console.log("✅ Admin created");

  // Create 10 Vendors
  const vendors: any[] = [];
  const farmNames = [
    "Green Valley Farm", "Sunrise Organic", "Urban Roots", "City Harvest",
    "Fresh Fields", "Eco Garden", "Nature's Best", "Pure Grow",
    "Leaf & Bloom", "Terra Farms",
  ];
  const locations = [
    "Downtown", "Eastside", "Westend", "Northgate", "Southpark",
    "Riverside", "Hillcrest", "Lakeview", "Meadows", "Oakridge",
  ];

  for (let i = 0; i < 10; i++) {
    const user = await prisma.user.create({
      data: {
        name: `Vendor ${i + 1}`,
        email: `vendor${i + 1}@urbanfarm.com`,
        password,
        role: "VENDOR",
      },
    });

    const profile = await prisma.vendorProfile.create({
      data: {
        userId: user.id,
        farmName: farmNames[i],
        farmLocation: locations[i],
        certificationStatus: i < 7 ? "APPROVED" : "PENDING",
      },
    });

    vendors.push({ user, profile });

    // Add sustainability cert for approved vendors
    if (i < 7) {
      await prisma.sustainabilityCert.create({
        data: {
          vendorId: profile.id,
          certifyingAgency: ["USDA Organic", "EU Organic", "Rainforest Alliance"][i % 3],
          certificationDate: new Date(2024, i, 1),
          status: "VERIFIED",
        },
      });
    }
  }
  console.log("✅ 10 Vendors created with profiles and certifications");

  // Create 5 Customers
  const customers: any[] = [];
  for (let i = 0; i < 5; i++) {
    const customer = await prisma.user.create({
      data: {
        name: `Customer ${i + 1}`,
        email: `customer${i + 1}@urbanfarm.com`,
        password,
        role: "CUSTOMER",
      },
    });
    customers.push(customer);
  }
  console.log("✅ 5 Customers created");

  // Create 100 Produces (spread across approved vendors)
  const categories = ["Vegetables", "Fruits", "Herbs", "Grains", "Dairy"];
  const produceNames = [
    "Tomatoes", "Lettuce", "Carrots", "Spinach", "Kale", "Peppers", "Cucumbers",
    "Zucchini", "Eggplant", "Broccoli", "Strawberries", "Blueberries", "Apples",
    "Basil", "Mint", "Cilantro", "Parsley", "Rosemary", "Thyme", "Oregano",
  ];

  for (let i = 0; i < 100; i++) {
    const vendorIdx = i % 7; // Only approved vendors
    await prisma.produce.create({
      data: {
        vendorId: vendors[vendorIdx].profile.id,
        name: `${produceNames[i % produceNames.length]} #${Math.floor(i / 20) + 1}`,
        description: `Fresh organic ${produceNames[i % produceNames.length].toLowerCase()} from ${farmNames[vendorIdx]}`,
        price: parseFloat((Math.random() * 20 + 1).toFixed(2)),
        category: categories[i % categories.length],
        certificationStatus: "VERIFIED",
        availableQuantity: Math.floor(Math.random() * 100) + 10,
      },
    });
  }
  console.log("✅ 100 Produces created");

  // Create rental spaces
  for (let i = 0; i < 10; i++) {
    await prisma.rentalSpace.create({
      data: {
        vendorId: vendors[i].profile.id,
        location: `${locations[i]} Garden Plot ${i + 1}`,
        size: ["Small (10x10)", "Medium (20x20)", "Large (30x30)"][i % 3],
        pricePerMonth: parseFloat((Math.random() * 100 + 25).toFixed(2)),
        isAvailable: i < 8,
      },
    });
  }
  console.log("✅ 10 Rental spaces created");

  // Create community posts
  const tips = [
    "Best composting techniques for beginners",
    "How to grow tomatoes in small spaces",
    "Organic pest control methods",
    "Water conservation tips for urban gardens",
    "Seasonal planting guide",
  ];
  for (let i = 0; i < 5; i++) {
    await prisma.communityPost.create({
      data: {
        userId: customers[i].id,
        title: tips[i],
        postContent: `Detailed guide about ${tips[i].toLowerCase()}. This is a comprehensive post sharing practical tips and experiences from urban farming.`,
      },
    });
  }
  console.log("✅ 5 Community posts created");

  // Create plants for tracking
  const plantSpecies = ["Tomato", "Basil", "Lettuce", "Pepper", "Strawberry"];
  const stages = ["SEEDLING", "VEGETATIVE", "FLOWERING", "FRUITING", "HARVEST"] as const;
  for (let i = 0; i < 5; i++) {
    await prisma.plant.create({
      data: {
        userId: customers[i % customers.length].id,
        name: `My ${plantSpecies[i]}`,
        species: plantSpecies[i],
        healthStatus: "HEALTHY",
        growthStage: stages[i],
        notes: `Tracking ${plantSpecies[i]} growth progress`,
      },
    });
  }
  console.log("✅ 5 Plants created for tracking");

  console.log("\n🎉 Seeding complete!");
  console.log("📧 Login credentials (all passwords: password123):");
  console.log("   Admin:    admin@urbanfarm.com");
  console.log("   Vendors:  vendor1@urbanfarm.com ... vendor10@urbanfarm.com");
  console.log("   Customers: customer1@urbanfarm.com ... customer5@urbanfarm.com");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
