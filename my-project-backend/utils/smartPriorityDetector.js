const { detectPriorityWithAI } = require('./aiPriorityDetector');
const { detectPriorityWithKeywords } = require('./priorityDetector');

const detectPriority = async (reasonText) => {
  try {
    const aiPriority = await detectPriorityWithAI(reasonText);
    console.log('✅ Priority detected using AI:', aiPriority);
    return { priority: aiPriority, method: 'AI' };

  } catch (error) {
    console.error('⚠️ AI detection failed, falling back to keywords:', error.message);

    const keywordPriority = detectPriorityWithKeywords(reasonText);
    return { priority: keywordPriority, method: 'Keyword' };
  }
};

module.exports = { detectPriority };