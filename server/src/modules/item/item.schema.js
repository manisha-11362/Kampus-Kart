const { z } = require('zod');

const createItemSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100),
  description: z.string().min(10, 'Description must be at least 10 characters').max(1000),
  categoryId: z.string().uuid('Invalid category'),
  condition: z.enum(['LIKE_NEW', 'GOOD', 'FAIR']),
  type: z.enum(['BUY', 'RENT', 'BOTH']),
  buyPrice: z.number().min(1).optional().nullable(),
  rentPrice: z.number().min(1).optional().nullable(),
  rentUnit: z.enum(['PER_DAY', 'PER_WEEK']).optional().nullable(),
  quantity: z.number().min(1).max(99).default(1),
  campusLocation: z.number().min(1).max(30),
}).refine((data) => {
  if (data.type === 'BUY' || data.type === 'BOTH') {
    if (!data.buyPrice) return false;
  }
  return true;
}, { message: 'Buy price is required for BUY or BOTH type' })
.refine((data) => {
  if (data.type === 'RENT' || data.type === 'BOTH') {
    if (!data.rentPrice || !data.rentUnit) return false;
  }
  return true;
}, { message: 'Rent price and unit are required for RENT or BOTH type' });

const updateItemSchema = z.object({
  title: z.string().min(3).max(100).optional(),
  description: z.string().min(10).max(1000).optional(),
  categoryId: z.string().uuid().optional(),
  condition: z.enum(['LIKE_NEW', 'GOOD', 'FAIR']).optional(),
  type: z.enum(['BUY', 'RENT', 'BOTH']).optional(),
  buyPrice: z.number().min(1).optional().nullable(),
  rentPrice: z.number().min(1).optional().nullable(),
  rentUnit: z.enum(['PER_DAY', 'PER_WEEK']).optional().nullable(),
  quantity: z.number().min(1).max(99).optional(),
  campusLocation: z.number().min(1).max(30).optional(),
});

const reportItemSchema = z.object({
  reason: z.enum(['INAPPROPRIATE', 'FAKE', 'SPAM', 'OTHER']),
  details: z.string().max(500).optional(),
});

const searchSchema = z.object({
  q: z.string().optional(),
  categoryId: z.string().optional(),
  type: z.enum(['BUY', 'RENT', 'BOTH', 'ALL']).optional(),
  condition: z.enum(['LIKE_NEW', 'GOOD', 'FAIR', 'ALL']).optional(),
  minPrice: z.string().optional(),
  maxPrice: z.string().optional(),
  campus: z.string().optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

module.exports = {
  createItemSchema,
  updateItemSchema,
  reportItemSchema,
  searchSchema,
};