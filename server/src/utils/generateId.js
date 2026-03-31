const generateProductId = () => {
  const year = new Date().getFullYear();
  const random = Math.floor(10000 + Math.random() * 90000);
  return `KK-ITEM-${year}-${random}`;
};

const generateOrderId = () => {
  const year = new Date().getFullYear();
  const random = Math.floor(100000 + Math.random() * 900000);
  return `KK-ORD-${year}-${random}`;
};

const generateInvoiceId = () => {
  const year = new Date().getFullYear();
  const random = Math.floor(100000 + Math.random() * 900000);
  return `KK-INV-${year}-${random}`;
};

module.exports = {
  generateProductId,
  generateOrderId,
  generateInvoiceId,
};