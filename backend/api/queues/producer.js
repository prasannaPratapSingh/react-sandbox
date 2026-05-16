const jobQueue = require("./jobQueue")

const addJob = async (code) => {
    const job = await jobQueue.add('execute', { code }, {
        attempts: 2,
        removeOnComplete: false,
        removeOnFail: false
    })

    return job.id;
}

module.exports = { addJob }