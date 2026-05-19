import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

dotenv.config()

const app = express()
const port = process.env.PORT || 3001

const adapter = new PrismaBetterSqlite3({
  url: './prisma/dev.db'
})
const prisma = new PrismaClient({ adapter })

app.use(cors())
app.use(express.json())

// Product Routes
app.get('/api/products', async (req, res) => {
  try {
    const products = await prisma.product.findMany()
    res.json(products)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' })
  }
})

app.get('/api/products/:id', async (req, res) => {
  const { id } = req.params
  try {
    const product = await prisma.product.findUnique({
      where: { id },
    })
    if (product) {
      res.json(product)
    } else {
      res.status(404).json({ error: 'Product not found' })
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch product' })
  }
})

app.post('/api/products', async (req, res) => {
  const { name, description, price, imageUrl, stock } = req.body
  try {
    const product = await prisma.product.create({
      data: { name, description, price, imageUrl, stock },
    })
    res.status(201).json(product)
  } catch (error) {
    res.status(500).json({ error: 'Failed to create product' })
  }
})

app.put('/api/products/:id', async (req, res) => {
  const { id } = req.params
  const { name, description, price, imageUrl, stock } = req.body
  try {
    const product = await prisma.product.update({
      where: { id },
      data: { name, description, price, imageUrl, stock },
    })
    res.json(product)
  } catch (error) {
    res.status(500).json({ error: 'Failed to update product' })
  }
})

app.delete('/api/products/:id', async (req, res) => {
  const { id } = req.params
  try {
    await prisma.product.delete({
      where: { id },
    })
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete product' })
  }
})

// Cart Routes
app.get('/api/cart/:sessionId', async (req, res) => {
  const { sessionId } = req.params
  try {
    const cart = await prisma.cart.findUnique({
      where: { sessionId },
      include: { items: { include: { product: true } } },
    })
    res.json(cart || { sessionId, items: [] })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch cart' })
  }
})

app.post('/api/cart/:sessionId/items', async (req, res) => {
  const { sessionId } = req.params
  const { productId, quantity } = req.body

  try {
    let cart = await prisma.cart.findUnique({
      where: { sessionId },
    })

    if (!cart) {
      cart = await prisma.cart.create({
        data: { sessionId },
      })
    }

    const existingItem = await prisma.cartItem.findFirst({
      where: { cartId: cart.id, productId },
    })

    if (existingItem) {
      const updatedItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      })
      res.json(updatedItem)
    } else {
      const newItem = await prisma.cartItem.create({
        data: { cartId: cart.id, productId, quantity },
      })
      res.json(newItem)
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to add item to cart' })
  }
})

// Checkout Route
app.post('/api/checkout', async (req, res) => {
  const { sessionId } = req.body

  try {
    const cart = await prisma.cart.findUnique({
      where: { sessionId },
      include: { items: { include: { product: true } } },
    })

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' })
    }

    const totalAmount = cart.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

    // Start a transaction to ensure atomicity
    const order = await prisma.$transaction(async (tx) => {
      // 1. Create the order
      const newOrder = await tx.order.create({
        data: {
          sessionId,
          totalAmount,
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.product.price,
            })),
          },
        },
      })

      // 2. Reduce stock for each product
      for (const item of cart.items) {
        if (item.product.stock < item.quantity) {
          throw new Error(`Insufficient stock for ${item.product.name}`)
        }
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        })
      }

      // 3. Clear cart
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      })

      return newOrder
    })

    res.status(201).json(order)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: error instanceof Error ? error.message : 'Checkout failed' })
  }
})

// Customer Order Route
app.get('/api/orders/:sessionId', async (req, res) => {
  const { sessionId } = req.params
  try {
    const orders = await prisma.order.findMany({
      where: { sessionId },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
    })
    res.json(orders)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' })
  }
})

// Admin Order Routes
app.get('/api/admin/orders', async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
    })
    res.json(orders)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' })
  }
})

app.patch('/api/admin/orders/:id/status', async (req, res) => {
  const { id } = req.params
  const { status } = req.body
  try {
    const order = await prisma.$transaction(async (tx) => {
      const currentOrder = await tx.order.findUnique({
        where: { id },
        include: { items: true },
      })

      if (!currentOrder) {
        throw new Error('Order not found')
      }

      // If moving to CANCELLED or REFUNDED from a "positive" status, restore stock
      const isRestoring = (status === 'CANCELLED' || status === 'REFUNDED') && 
                          (currentOrder.status !== 'CANCELLED' && currentOrder.status !== 'REFUNDED')

      if (isRestoring) {
        for (const item of currentOrder.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          })
        }
      }

      // If moving FROM CANCELLED or REFUNDED to something else, decrease stock again?
      // For simplicity, let's just handle the restoration for now.

      return await tx.order.update({
        where: { id },
        data: { status },
      })
    })
    res.json(order)
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order status' })
  }
})

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`)
})
