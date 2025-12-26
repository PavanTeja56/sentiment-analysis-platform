// const axios = require('axios');

// const ML_BASE_URL = process.env.ML_BASE_URL || 'http://host.docker.internal:8200';

// class SentimentAnalyzer {
//   constructor({ modelType = 'local' } = {}) {
//     this.modelType = modelType;
//   }

//   async callLocalSentiment(text) {
//     const res = await axios.post(`${ML_BASE_URL}/analyze`, { text });
//     return res.data; // { sentiment_label, confidence_score, model_name }
//   }

//   async callLocalEmotion(text) {
//     const res = await axios.post(`${ML_BASE_URL}/emotion`, { text });
//     return res.data; // { emotion, confidence_score, model_name }
//   }

//   async analyzeSingle(text, options = {}) {
//     const modelType = options.model_type || this.modelType;

//     if (modelType === 'external') {
//       // placeholder: external LLM call later
//       return {
//         sentiment_label: 'neutral',
//         confidence_score: 0.5,
//         emotion: 'neutral',
//         model_name: 'external-llm-placeholder',
//       };
//     }

//     const [sentiment, emotion] = await Promise.all([
//       this.callLocalSentiment(text),
//       this.callLocalEmotion(text),
//     ]);

//     return {
//       sentiment_label: sentiment.sentiment_label,
//       confidence_score: sentiment.confidence_score,
//       emotion: emotion.emotion,
//       model_name: sentiment.model_name,
//     };
//   }

//   async analyzeBatch(texts, options = {}) {
//     const results = [];
//     for (const text of texts) {
//       const res = await this.analyzeSingle(text, options);
//       results.push(res);
//     }
//     return {
//       model_type: options.model_type || this.modelType,
//       count: results.length,
//       items: results,
//     };
//   }
// }

// module.exports = { SentimentAnalyzer };
