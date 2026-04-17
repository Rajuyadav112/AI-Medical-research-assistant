const express = require('express');
const router = express.Router();
const Conversation = require('../models/Conversation');
const { expandQuery, synthesizeResponse } = require('../services/llmService');
const { fetchClinicalTrials, fetchPubMed, fetchOpenAlex } = require('../services/retrievalService');

router.post('/init', async (req, res) => {
  try {
    const { patientName, disease, location, query } = req.body;
    
    // Create new conversation
    const conversation = new Conversation({
      patientName,
      disease,
      location,
      messages: [{ role: 'user', content: query || `I want to know about ${disease}` }]
    });

    await conversation.save();

    res.json({ conversationId: conversation._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/message', async (req, res) => {
  try {
    const { conversationId, text } = req.body;
    
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });

    // Ensure initial message works if text is empty (from init)
    const currentQuery = text || conversation.messages[0].content;
    
    if (text) {
      conversation.messages.push({ role: 'user', content: currentQuery });
    }

    // 1. Expand query via LLM
    const expandedQuery = await expandQuery(conversation.disease, currentQuery, conversation.location);

    // 2. Parallel fetching
    const [trials, pubmedDocs, openAlexDocs] = await Promise.all([
      fetchClinicalTrials(conversation.disease, expandedQuery),
      fetchPubMed(expandedQuery),
      fetchOpenAlex(expandedQuery)
    ]);

    // 3. Pool and limit (mock re-ranking by picking top from each)
    let pooledDocs = [...trials.slice(0, 3), ...pubmedDocs.slice(0, 3), ...openAlexDocs.slice(0, 2)];

    // 4. Synthesize with LLM
    const context = {
        patientName: conversation.patientName,
        disease: conversation.disease,
        location: conversation.location
    };
    
    // Only send the last couple messages for context window saving
    const recentHistory = conversation.messages.slice(-4);
    
    const responseText = await synthesizeResponse(context, pooledDocs, recentHistory);

    conversation.messages.push({ role: 'assistant', content: responseText });
    await conversation.save();

    res.json({ 
        response: responseText, 
        sources: pooledDocs,
        expandedQuery 
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:id', async (req, res) => {
    try {
        const conversation = await Conversation.findById(req.params.id);
        if (!conversation) return res.status(404).json({ error: 'Not found' });
        res.json(conversation);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
