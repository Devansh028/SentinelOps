const defaultJobOptions = {
    attempts: 3,
    backoff: {
        type: "exponential",
        delay: 5000 // 5 seconds initial delay
    },
    removeOnComplete: {
        count: 100 // retain last 100 completed jobs
    },
    removeOnFail: {
        count: 1000 // retain last 1000 failed jobs
    }
};

module.exports = {
    defaultJobOptions
};
