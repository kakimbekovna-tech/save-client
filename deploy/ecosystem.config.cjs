module.exports = {
  apps: [
    {
      name: 'save-client',
      script: 'server.js',
      cwd: '/var/www/save-client',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '256M',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
}
