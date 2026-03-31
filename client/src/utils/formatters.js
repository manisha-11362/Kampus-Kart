export const formatPrice = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatCampus = (num) => `Campus ${num}`;

export const formatCondition = (condition) => {
  const map = {
    LIKE_NEW: 'Like New',
    GOOD: 'Good',
    FAIR: 'Fair',
  };
  return map[condition] || condition;
};

export const formatRentUnit = (unit) => {
  const map = {
    PER_DAY: 'per day',
    PER_WEEK: 'per week',
  };
  return map[unit] || unit;
};

export const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString('en-IN');
};

export const campusOptions = Array.from(
  { length: 30 },
  (_, i) => ({ value: i + 1, label: `Campus ${i + 1}` })
);