const { PrismaClient } = require('../node_modules/.prisma/client');

(async () => {
  const prisma = new PrismaClient();
  try {
    const tables = await prisma.$queryRawUnsafe("SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_name IN ('itinerary_master_categories','itinerary_master_items','itinerary_master_item_media')");
    console.log(tables);
  } catch(e) {
    console.error('ERR', e);
  } finally {
    await prisma.$disconnect();
  }
})();