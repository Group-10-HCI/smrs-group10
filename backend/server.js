const app = require('./app');
const connectDB = require('./src/config/db');
const env = require('./src/config/env');
const initCronJobs = require('./src/utils/cronJobs');

(async () => {
    try {
        //Connect to Database
        await connectDB();

        //Initialize Cron Jobs
        initCronJobs();

        //Start Server
        app.listen(env.PORT, () => {
            console.log(`Server running on http://localhost:${env.PORT} [${env.NODE_ENV}]`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
    }
})();