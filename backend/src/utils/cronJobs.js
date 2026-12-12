const cron = require('node-cron');
const RegistrationPeriod = require('../models/RegistrationPeriod');

// Schedule task to run every day at midnight (00:00)
const initCronJobs = () => {
    cron.schedule('0 0 * * *', async () => {
        try {
            console.log('[Cron Job] Running daily cleanup for expired registration periods...');

            const now = new Date();

            // Delete periods where the closeDate is in the past
            const result = await RegistrationPeriod.deleteMany({
                closeDate: { $lt: now }
            });

            if (result.deletedCount > 0) {
                console.log(`[Cron Job] Successfully deleted ${result.deletedCount} expired registration period(s).`);
            } else {
                console.log('[Cron Job] No expired periods to delete.');
            }
        } catch (error) {
            console.error('[Cron Job] Error deleting expired periods:', error);
        }
    });

    console.log('[Cron Job] Daily cleanup task scheduled.');
};

module.exports = initCronJobs;