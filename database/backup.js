const { exec } = require('child_process');
require('dotenv').config({ path: '../backend/.env' });

const backupDatabase = () => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = `./backups/gym_management_${timestamp}`;
  
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/gym_management';
  
  exec(`mongodump --uri="${mongoUri}" --out="${backupPath}"`, (error, stdout, stderr) => {
    if (error) {
      console.error('Backup failed:', error);
      return;
    }
    console.log(`Database backed up to: ${backupPath}`);
  });
};

backupDatabase();