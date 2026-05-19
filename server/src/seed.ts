import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

const adapter = new PrismaBetterSqlite3({
  url: './prisma/dev.db'
})
const prisma = new PrismaClient({ adapter })

async function main() {
  const products = [
    {
      name: 'Classic T-Shirt',
      description: 'A comfortable classic t-shirt made from 100% cotton.',
      price: 19.99,
      imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500',
      stock: 100,
    },
    {
      name: 'Denim Jacket',
      description: 'A stylish denim jacket for any occasion.',
      price: 59.99,
      imageUrl: 'https://images.unsplash.com/photo-1576871333019-22569ccd3ef4?w=500',
      stock: 50,
    },
    {
      name: 'Leather Boots',
      description: 'Durable and stylish leather boots.',
      price: 89.99,
      imageUrl: 'https://images.unsplash.com/photo-1520639889410-d65c36fbec9d?w=500',
      stock: 30,
    },
    {
      name: 'Canvas Backpack',
      description: 'Versatile canvas backpack with multiple compartments.',
      price: 45.00,
      imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500',
      stock: 40,
    },
  ]

  for (const product of products) {
    await prisma.product.create({
      data: product,
    })
  }

  console.log('Seed data created successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
