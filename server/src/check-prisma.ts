import { PrismaClient } from '@prisma/client'

async function check() {
  const prisma = new PrismaClient()
  try {
    console.log('Checking Order model fields...')
    // @ts-ignore - we want to see if it actually works at runtime even if TS complains, 
    // but ideally we want TS NOT to complain now.
    const orderFields = Object.keys(prisma.order)
    console.log('Order delegate methods:', orderFields)
    
    // Attempt to validate a create call without actually executing it if possible, 
    // or just execute a failing one and see the error.
    await prisma.order.create({
      data: {
        sessionId: 'test-session',
        totalAmount: 0,
        status: 'PENDING'
      }
    })
    console.log('Successfully created a test order!')
  } catch (e: any) {
    console.error('Error during check:', e.message)
  } finally {
    await prisma.$disconnect()
  }
}

check()
