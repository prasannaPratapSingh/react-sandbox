const { Worker } = require("bullmq");
const { runContainer } = require("./docker/runner");
const redis = require("../shared/redisClient");


const worker = new Worker('code-execution', async (job) => {
    const { code } = job.data;
    console.log(`Processing job ${job.id}`);

    await job.updateProgress(10);

    const result = await runContainer(code);

    await job.updateProgress(100);
    console.log(`Job ${job.id} completed — preview at ${result.previewUrl}`)

    return {
        previewUrl: result.previewUrl,
        logs: result.logs
    }

}, {
    connection: redis,
    concurrency: 2,
    limiter: {
        max: 10,
        duration: 1000
    }
})


// lifecycle events — good for debugging
worker.on('active', (job) => {
    console.log(`Job ${job.id} started`)
})

worker.on('completed', (job) => {
    console.log(`Job ${job.id} completed`)
})

worker.on('failed', (job, err) => {
    console.error(`Job ${job.id} failed:`, err.message)
})

worker.on('error', (err) => {
    console.error('Worker error:', err)
})

console.log('Worker is running and waiting for jobs...')

