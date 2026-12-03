const urgentKeywords = [
  'emergency', 'hospital', 'accident', 'critical',
  'death', 'surgery', 'serious illness', 'icu',
  'urgent', 'demise', 'heart attack', 'operation',
];

const detectPriorityWithKeywords = (reasonText) => {
  const text = reasonText.toLowerCase();
  const isUrgent = urgentKeywords.some((keyword) => text.includes(keyword));
  return isUrgent ? 'Urgent' : 'Normal';
};

module.exports = { detectPriorityWithKeywords };