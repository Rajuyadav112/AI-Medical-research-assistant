const { HfInference } = require('@huggingface/inference');

const hf = new HfInference(process.env.HUGGINGFACE_API_KEY);
// We switch to Llama-3.2-3B-Instruct since it is a highly stable, lightweight model on the free tier
const MODEL = 'meta-llama/Llama-3.2-3B-Instruct';

const expandQuery = async (disease, initialQuery, location) => {
  const prompt = `You are a medical research assistant. Given a patient's disease, their intent/query, and optionally their location, generate a single focused search query string that can be used to search PubMed and ClinicalTrials. Return ONLY the search query string and nothing else.
Disease: ${disease}
Query: ${initialQuery}
Location: ${location || 'None'}
`;

  try {
    const response = await hf.chatCompletion({
      model: MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 50
    });
    return response.choices[0].message.content.trim();
  } catch (err) {
    console.error('LLM Query Expansion Error:', err.message);
    return `${disease} ${initialQuery}`.trim();
  }
};

const synthesizeResponse = async (context, documents, chatHistory) => {
  const docsText = documents.map((d, i) => `[${i+1}] Source: ${d.source} | Title: ${d.title} | Snippet: ${d.snippet}`).join('\n\n');
  
  const historyText = chatHistory.map(m => `${m.role}: ${m.content}`).join('\n');

  const prompt = `You are an expert Medical Research Assistant named Curalink.
Use the following context about the patient and the provided retrieved documents to answer their query.
If you don't know the answer based on the documents, say so. Do not hallucinate.
Provide your answer in a structured Markdown format with the following sections:
- **Condition Overview**: Summarize the disease and context briefly.
- **Research Insights**: Provide insights based ONLY on the provided publications.
- **Clinical Trials**: Mention any relevant clinical trials from the data.
- **Source Attribution**: Cite the sources you used using the [1], [2] format corresponding to the documents.

Patient Context:
Disease: ${context.disease}
Name: ${context.patientName}
Location: ${context.location}

Retrieved Documents:
${docsText}

Recent Chat History:
${historyText}

Assistant Answer:`;

  try {
    const response = await hf.chatCompletion({
      model: MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1500
    });
    return response.choices[0].message.content.trim();
  } catch (err) {
    console.error('LLM Synthesis Error:', err.message);
    return 'There was an error generating the response. Please try again.';
  }
};

module.exports = {
  expandQuery,
  synthesizeResponse
};
