module.exports = {
  apps: [
    {
      name: 'excel-compare-backend',
      cwd: '.',
      script: 'index.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        PORT: 3001
      },
      error_file: './logs/backend-error.log',
      out_file: './logs/backend-out.log'
    }
  ]
};
