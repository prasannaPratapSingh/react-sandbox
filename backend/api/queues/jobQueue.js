const { Queue } = require('bullmq');
const redis = require('../../shared/redisClient.js');

const jobQueue = new Queue('code-execution', {
    connection: redis
})

module.exports = jobQueue;