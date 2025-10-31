module.exports = {
  apps: [
    {
      name: 'ntt-rental-scraper',
      script: 'C:/Users/Vu/AppData/Local/Microsoft/WindowsApps/python.exe',
      args: 'scraper-daemon.py',
      cwd: 'E:/DATT/chatbot_ui/backend',  // Absolute path
      
      // Environment
      env: {
        NODE_ENV: 'production',
        DB_HOST: 'localhost',
        DB_NAME: 'ntt_student_support',
        DB_USER: 'root',
        DB_PASSWORD: '',
        SCRAPE_INTERVAL_HOURS: '6',
        MAX_PAGES_PER_DISTRICT: '5'
      },
      
      // PM2 Configuration
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      
      // Restart strategy
      min_uptime: '10s',
      max_restarts: 10,
      restart_delay: 5000,
      
      // Logging
      error_file: './logs/scraper-error.log',
      out_file: './logs/scraper-out.log',
      log_file: './logs/scraper-combined.log',
      time: true,
      
      // Log rotation
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      
      // Cron restart (optional - restart daily at 3 AM)
      cron_restart: '0 3 * * *',
      
      // Graceful shutdown
      kill_timeout: 5000,
      wait_ready: true,
      listen_timeout: 3000
    }
  ]
};
