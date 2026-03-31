const prisma = require('../../config/db');
const cloudinary = require('../../config/storage');
const { generateProductId } = require('../../utils/generateId');
const logger = require('../../utils/logger');

const uploadImagesToCloudinary = async (files) => {
  const urls = [];
  for (const file of files) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'kampus-kart/items',
          transformation: [
            { width: 800, height: 800, crop: 'limit' },
            { quality: 'auto' },
            { fetch_format: 'auto' },
          ],
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(file.buffer);
    });
    urls.push(result.secure_url);
  }
  return urls;
};

const createItem = async (sellerId, data, files) => {
  if (!files || files.length === 0) {
    throw Object.assign(
      new Error('At least one image is required'),
      { statusCode: 400 }
    );
  }

  if (files.length > 5) {
    throw Object.assign(
      new Error('Maximum 5 images allowed'),
      { statusCode: 400 }
    );
  }

  const category = await prisma.category.findUnique({
    where: { id: data.categoryId },
  });

  if (!category) {
    throw Object.assign(new Error('Invalid category'), { statusCode: 400 });
  }

  const images = await uploadImagesToCloudinary(files);

  let productId = generateProductId();
  while (await prisma.item.findUnique({ where: { id: productId } })) {
    productId = generateProductId();
  }

  const item = await prisma.item.create({
    data: {
      id: productId,
      sellerId,
      categoryId: data.categoryId,
      title: data.title,
      description: data.description,
      condition: data.condition,
      type: data.type,
      buyPrice: data.buyPrice || null,
      rentPrice: data.rentPrice || null,
      rentUnit: data.rentUnit || null,
      quantity: data.quantity || 1,
      campusLocation: data.campusLocation,
      images,
      status: 'AVAILABLE',
      isDemo: false,
    },
    include: {
      category: true,
    },
  });

  await prisma.wallet.update({
    where: { userId: sellerId },
    data: { earnedCredits: { increment: 10 } },
  });

  logger.info(`Item created: ${productId} by user: ${sellerId}`);
  return item;
};

const getItems = async (filters, userId = null) => {
  const {
    q,
    categoryId,
    type,
    condition,
    minPrice,
    maxPrice,
    campus,
    page = 1,
    limit = 12,
  } = filters;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const where = {
    status: 'AVAILABLE',
    isDemo: userId ? false : true,
  };

  if (q) {
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
    ];
  }

  if (categoryId) where.categoryId = categoryId;

  if (type && type !== 'ALL') {
    if (type === 'BUY') {
      where.OR = [
        ...(where.OR || []),
        { type: 'BUY' },
        { type: 'BOTH' },
      ];
    } else if (type === 'RENT') {
      where.OR = [
        ...(where.OR || []),
        { type: 'RENT' },
        { type: 'BOTH' },
      ];
    } else {
      where.type = type;
    }
  }

  if (condition && condition !== 'ALL') where.condition = condition;
  if (campus) where.campusLocation = parseInt(campus);

  if (minPrice || maxPrice) {
    where.OR = where.OR || [];
    const priceFilter = {};
    if (minPrice) priceFilter.gte = parseInt(minPrice);
    if (maxPrice) priceFilter.lte = parseInt(maxPrice);
    where.OR.push({ buyPrice: priceFilter });
    where.OR.push({ rentPrice: priceFilter });
  }

  const [items, total] = await Promise.all([
    prisma.item.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        type: true,
        condition: true,
        buyPrice: true,
        rentPrice: true,
        rentUnit: true,
        campusLocation: true,
        images: true,
        status: true,
        createdAt: true,
        category: {
          select: { name: true, slug: true, icon: true },
        },
      },
    }),
    prisma.item.count({ where }),
  ]);

  return {
    items,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit)),
    },
  };
};

const getItemById = async (id, userId = null) => {
  const item = await prisma.item.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      type: true,
      condition: true,
      buyPrice: true,
      rentPrice: true,
      rentUnit: true,
      quantity: true,
      campusLocation: true,
      images: true,
      status: true,
      isDemo: true,
      createdAt: true,
      category: {
        select: { name: true, slug: true, icon: true },
      },
    },
  });

  if (!item) {
    throw Object.assign(new Error('Item not found'), { statusCode: 404 });
  }

  if (item.isDemo && userId) {
  throw Object.assign(
    new Error('Item not found'),
    { statusCode: 404 }
  );
}

if (!item.isDemo && !userId) {
  throw Object.assign(
    new Error('Please login to view this item'),
    { statusCode: 401 }
  );
}

  return item;
};

const getUserItems = async (userId) => {
  return prisma.item.findMany({
    where: { sellerId: userId, isDemo: false },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      title: true,
      type: true,
      condition: true,
      buyPrice: true,
      rentPrice: true,
      rentUnit: true,
      campusLocation: true,
      images: true,
      status: true,
      quantity: true,
      createdAt: true,
      category: {
        select: { name: true, slug: true, icon: true },
      },
    },
  });
};

const updateItem = async (id, userId, data) => {
  const item = await prisma.item.findUnique({ where: { id } });

  if (!item) {
    throw Object.assign(new Error('Item not found'), { statusCode: 404 });
  }

  if (item.sellerId !== userId) {
    throw Object.assign(
      new Error('You can only edit your own listings'),
      { statusCode: 403 }
    );
  }

  if (item.status !== 'AVAILABLE') {
    throw Object.assign(
      new Error('Cannot edit an item that is not available'),
      { statusCode: 400 }
    );
  }

  return prisma.item.update({
    where: { id },
    data: {
      ...data,
      updatedAt: new Date(),
    },
  });
};

const deleteItem = async (id, userId, role) => {
  const item = await prisma.item.findUnique({ where: { id } });

  if (!item) {
    throw Object.assign(new Error('Item not found'), { statusCode: 404 });
  }

  if (item.sellerId !== userId && role !== 'ADMIN' && role !== 'MODERATOR') {
    throw Object.assign(
      new Error('You can only delete your own listings'),
      { statusCode: 403 }
    );
  }

  await prisma.item.update({
    where: { id },
    data: { status: 'REMOVED' },
  });

  logger.info(`Item removed: ${id} by user: ${userId}`);
  return { message: 'Item removed successfully' };
};

const reportItem = async (itemId, userId, data) => {
  const item = await prisma.item.findUnique({ where: { id: itemId } });

  if (!item) {
    throw Object.assign(new Error('Item not found'), { statusCode: 404 });
  }

  const existing = await prisma.report.findFirst({
    where: { itemId, userId },
  });

  if (existing) {
    throw Object.assign(
      new Error('You have already reported this item'),
      { statusCode: 400 }
    );
  }

  await prisma.report.create({
    data: {
      itemId,
      userId,
      reason: data.reason,
      details: data.details || null,
    },
  });

  return { message: 'Item reported successfully. Our team will review it.' };
};

const getCategories = async () => {
  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  });
};

const searchAutocomplete = async (q, userId) => {
  if (!q || q.length < 2) return [];

  const where = {
    status: 'AVAILABLE',
    isDemo: userId ? false : true,
    OR: [
      { title: { contains: q, mode: 'insensitive' } },
    ],
  };

  const items = await prisma.item.findMany({
    where,
    take: 5,
    select: {
      id: true,
      title: true,
      type: true,
      buyPrice: true,
      rentPrice: true,
      images: true,
    },
  });

  return items;
};

module.exports = {
  createItem,
  getItems,
  getItemById,
  getUserItems,
  updateItem,
  deleteItem,
  reportItem,
  getCategories,
  searchAutocomplete,
};