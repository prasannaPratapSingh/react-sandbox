const express = require('express');  // was 'ecpress' typo
const { addJob } = require('../queues/producer');  // was importing from wrong file
const jobQueue = require('../queues/jobQueue');

const router = express.Router();

// POST /execute
router.post('/execute', async (req, res) => {  // missing async
    const { code } = req.body;

    if (!code || code.trim() === '') {
        return res.status(400).json({ error: 'No code provided' })
    }

    if (code.length > 50000) {
        return res.status(400).json({ error: 'Code too large' })
    }

    const jobId = await addJob(code);
    res.json({ jobId });
})

// GET /result/:jobId  
router.get('/result/:jobId', async (req, res) => {  // missing : before jobId, missing async
    const { jobId } = req.params;
    const job = await jobQueue.getJob(jobId);

    if (!job) {
        return res.status(404).json({ error: 'Job not found' })
    }

    const state = await job.getState();  // was missing await

    if (state === 'completed') {
        res.json({ status: 'completed', result: job.returnvalue });
    } else if (state === 'failed') {
        res.json({ status: 'failed', error: job.failedReason });
    } else {
        res.json({ status: state });
    }
})

module.exports = router;