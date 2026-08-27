import { PrismaClient, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function slugify(input: string, fallback: string) {
  const s = input
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return s || fallback;
}

const categories = [
  { name: "เสื้อผ้า", slug: "clothing" },
  { name: "รองเท้า", slug: "shoes" },
  { name: "กระเป๋า", slug: "bags" },
  { name: "อุปกรณ์เสริม", slug: "accessories" },
];

type SeedProduct = {
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  categorySlug: string;
};

const products: SeedProduct[] = [
  { name: "เสื้อยืดคอกลมสีดำ", slug: "tee-crew-black", description: "เสื้อยืดผ้าคอตตอน 100% สีดำ ทรงเรกูลาร์ฟิต มีไซส์ S / M / L / XL ใส่สบาย ระบายอากาศดี", price: 290, stock: 40, categorySlug: "clothing" },
  { name: "เสื้อยืดคอกลมสีขาว", slug: "tee-crew-white", description: "เสื้อยืดผ้าคอตตอน 100% สีขาว ทรงเรกูลาร์ฟิต เนื้อผ้าหนากำลังดี ไม่บางจนเกินไป", price: 290, stock: 35, categorySlug: "clothing" },
  { name: "เสื้อเชิ้ตอ็อกซ์ฟอร์ดสีฟ้า", slug: "shirt-oxford-blue", description: "เสื้อเชิ้ตแขนยาวผ้าอ็อกซ์ฟอร์ดสีฟ้าอ่อน ใส่ทำงานหรือลำลองได้ กระดุมเปลือกหอย", price: 690, stock: 20, categorySlug: "clothing" },
  { name: "เสื้อฮู้ดดี้สีเทา", slug: "hoodie-grey", description: "เสื้อฮู้ดดี้มีกระเป๋าหน้า ผ้าสำลีด้านในขึ้นขน อุ่นสบาย เหมาะกับห้องแอร์และหน้าหนาว", price: 890, stock: 18, categorySlug: "clothing" },
  { name: "กางเกงยีนส์ทรงกระบอก", slug: "jeans-straight", description: "กางเกงยีนส์ทรงกระบอกเล็ก ผ้าไม่ยืด สีน้ำเงินเข้ม เอว 28-36", price: 990, stock: 25, categorySlug: "clothing" },
  { name: "กางเกงขาสั้นชิโน่", slug: "shorts-chino", description: "กางเกงขาสั้นผ้าชิโน่ สีกากี ความยาวเหนือเข่า มีกระเป๋าข้าง 2 ใบ", price: 490, stock: 30, categorySlug: "clothing" },
  { name: "รองเท้าผ้าใบสีขาว", slug: "sneakers-white", description: "รองเท้าผ้าใบหนังสังเคราะห์สีขาว พื้นยางกันลื่น น้ำหนักเบา แมตช์กับทุกชุด ไซส์ 39-45", price: 1290, stock: 22, categorySlug: "shoes" },
  { name: "รองเท้าวิ่งน้ำหนักเบา", slug: "running-lightweight", description: "รองเท้าวิ่งพื้นโฟมนุ่ม รองรับแรงกระแทก อัปเปอร์ตาข่ายระบายอากาศ เหมาะกับวิ่งระยะ 5-10 กม.", price: 2190, stock: 15, categorySlug: "shoes" },
  { name: "รองเท้าแตะหูหนีบ", slug: "sandals-flipflop", description: "รองเท้าแตะหูหนีบพื้น EVA เบาและลอยน้ำ ใส่เดินชายหาดหรือในบ้าน สีดำ/กรม", price: 250, stock: 50, categorySlug: "shoes" },
  { name: "รองเท้าบูทหนังสีน้ำตาล", slug: "boots-leather-brown", description: "รองเท้าบูทหุ้มข้อหนังแท้สีน้ำตาล เย็บพื้นแบบ Goodyear welt ทนทาน ใส่ได้หลายปี", price: 3990, stock: 8, categorySlug: "shoes" },
  { name: "กระเป๋าเป้ 20 ลิตร", slug: "backpack-20l", description: "กระเป๋าเป้ผ้าโพลีเอสเตอร์กันน้ำ ช่องใส่โน้ตบุ๊ก 15 นิ้ว สายสะพายบุนุ่ม เหมาะกับใช้ทุกวัน", price: 1490, stock: 17, categorySlug: "bags" },
  { name: "กระเป๋าสะพายข้างใบเล็ก", slug: "crossbody-small", description: "กระเป๋าสะพายข้างทรงกล่อง ปรับสายได้ ใส่โทรศัพท์ กระเป๋าเงิน และกุญแจได้พอดี", price: 590, stock: 28, categorySlug: "bags" },
  { name: "กระเป๋าผ้าแคนวาส", slug: "tote-canvas", description: "กระเป๋าผ้าแคนวาสหนา หูยาวสะพายไหล่ได้ ซักได้ พับเก็บง่าย ลายสกรีนมินิมอล", price: 320, stock: 45, categorySlug: "bags" },
  { name: "กระเป๋าเดินทางล้อลาก 20 นิ้ว", slug: "luggage-20in", description: "กระเป๋าเดินทางเปลือกแข็ง ABS ล้อคู่ 360 องศา รหัส TSA ขนาดขึ้นเครื่องได้", price: 2790, stock: 10, categorySlug: "bags" },
  { name: "หมวกแก๊ปผ้าคอตตอน", slug: "cap-cotton", description: "หมวกแก๊ปทรงเบสบอล ผ้าคอตตอน ปรับขนาดด้านหลังด้วยเข็มขัดโลหะ สีดำ/กรม/กากี", price: 350, stock: 33, categorySlug: "accessories" },
  { name: "เข็มขัดหนังแท้", slug: "belt-leather", description: "เข็มขัดหนังแท้หัวเข็มขัดโลหะรมดำ หน้ากว้าง 3.5 ซม. ตัดขนาดได้ตามรอบเอว", price: 690, stock: 19, categorySlug: "accessories" },
  { name: "ถุงเท้าข้อกลาง แพ็ก 3 คู่", slug: "socks-3pack", description: "ถุงเท้าข้อกลางผ้าคอตตอนผสม กันอับชื้น แพ็ก 3 คู่ สีพื้น", price: 240, stock: 60, categorySlug: "accessories" },
  { name: "แว่นกันแดดทรงเหลี่ยม", slug: "sunglasses-square", description: "แว่นกันแดดเลนส์โพลาไรซ์ UV400 กรอบอะซิเตททรงเหลี่ยม พร้อมซองผ้าและกล่อง", price: 890, stock: 14, categorySlug: "accessories" },
  { name: "นาฬิกาข้อมือสายหนัง", slug: "watch-leather", description: "นาฬิกาข้อมือหน้าปัดมินิมอล สายหนังแท้ กันน้ำ 3 ATM เครื่องควอตซ์ญี่ปุ่น", price: 1990, stock: 12, categorySlug: "accessories" },
  { name: "ผ้าพันคอผ้าฝ้าย", slug: "scarf-cotton", description: "ผ้าพันคอผ้าฝ้ายเนื้อบาง ขนาด 180x70 ซม. ลายทาง ใส่ได้ทั้งชายและหญิง", price: 390, stock: 0, categorySlug: "accessories" },
];

async function main() {
  const categoryIdBySlug = new Map<string, string>();
  for (const c of categories) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name },
      create: c,
    });
    categoryIdBySlug.set(c.slug, row.id);
  }

  for (const p of products) {
    const categoryId = categoryIdBySlug.get(p.categorySlug);
    if (!categoryId) throw new Error(`missing category ${p.categorySlug}`);
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        description: p.description,
        price: new Prisma.Decimal(p.price),
        stock: p.stock,
        categoryId,
      },
      create: {
        name: p.name,
        slug: slugify(p.slug, p.slug),
        description: p.description,
        price: new Prisma.Decimal(p.price),
        stock: p.stock,
        categoryId,
      },
    });
  }

  const passwordHash = await bcrypt.hash("password123", 10);
  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: { role: "ADMIN", passwordHash, name: "ผู้ดูแลระบบ" },
    create: { email: "admin@example.com", role: "ADMIN", passwordHash, name: "ผู้ดูแลระบบ" },
  });
  await prisma.user.upsert({
    where: { email: "customer@example.com" },
    update: { role: "CUSTOMER", passwordHash, name: "ลูกค้าทดสอบ" },
    create: { email: "customer@example.com", role: "CUSTOMER", passwordHash, name: "ลูกค้าทดสอบ" },
  });

  console.log(
    `seeded: ${categories.length} categories, ${products.length} products, 2 users (admin@example.com / customer@example.com, password: password123)`,
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
