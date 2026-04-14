# Excel Compare App - Ubuntu Server 24.04 Deployment Guide

## Folder Structure

```
claude/
├── frontend/          # React + Vite application
│   ├── src/
│   │   ├── components/
│   │   │   ├── FileUpload.jsx
│   │   │   ├── ColumnSelector.jsx
│   │   │   └── Results.jsx
│   │   ├── styles/
│   │   │   └── index.css
│   │   ├── App.jsx
│   │   └── index.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── backend/           # Express.js API server
│   ├── routes/
│   │   ├── upload.js
│   │   ├── compare.js
│   │   └── download.js
│   ├── utils/
│   │   ├── excelParser.js
│   │   └── comparator.js
│   ├── uploads/       # Temporary file storage (create on deploy)
│   ├── results/       # Generated files (create on deploy)
│   ├── index.js
│   └── package.json
│
└── DEPLOYMENT.md      # This file
```

## Prerequisites (Ubuntu Server 24.04)

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 for process management
sudo npm install -g pm2

# Verify installations
node --version  # Should show v20.x
npm --version
pm2 --version
```

## Deployment Steps

### 1. Upload Files to Server

```bash
# On your local machine, copy the claude folder to server
scp -r claude/ user@your-server-ip:/home/user/excel-compare-app/

# Or use git
git clone <your-repo> /home/user/excel-compare-app/claude
```

### 2. Install Dependencies

```bash
cd /home/user/excel-compare-app/claude

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Build Frontend for Production

```bash
cd /home/user/excel-compare-app/claude/frontend
npm run build
```

This creates a `dist/` folder with optimized static files.

### 4. Create Required Directories

```bash
cd /home/user/excel-compare-app/claude/backend
mkdir -p uploads results
```

### 5. Configure PM2

Create a PM2 ecosystem config file:

```bash
cd /home/user/excel-compare-app/claude
nano ecosystem.config.js
```

```javascript
module.exports = {
  apps: [
    {
      name: 'excel-compare-backend',
      cwd: './backend',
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
```

### 6. Start the Application

```bash
cd /home/user/excel-compare-app/claude

# Create logs directory
mkdir -p logs

# Start backend with PM2
pm2 start ecosystem.config.js

# Save PM2 process list (auto-restart on reboot)
pm2 save

# Setup PM2 to start on boot
pm2 startup
# Copy and run the command that PM2 outputs
```

### 7. Configure Nginx (Reverse Proxy)

```bash
sudo apt install -y nginx
sudo nano /etc/nginx/sites-available/excel-compare
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend static files
    location / {
        root /home/user/excel-compare-app/claude/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API proxy
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Increase upload limit for large Excel files
    client_max_body_size 50M;
}
```

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/excel-compare /etc/nginx/sites-enabled/

# Test nginx configuration
sudo nginx -t

# Restart nginx
sudo systemctl restart nginx
```

### 8. Setup SSL (Optional but Recommended)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## Management Commands

```bash
# View running processes
pm2 status

# View logs
pm2 logs excel-compare-backend

# Restart backend
pm2 restart excel-compare-backend

# Stop backend
pm2 stop excel-compare-backend

# Monitor resources
pm2 monit
```

## Environment Variables (Optional)

Create a `.env` file in the backend folder:

```bash
cd /home/user/excel-compare-app/claude/backend
nano .env
```

```env
PORT=3001
NODE_ENV=production
```

## Firewall Configuration

```bash
# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall (if not already enabled)
sudo ufw enable
```

## Troubleshooting

### Backend not starting
```bash
pm2 logs excel-compare-backend --lines 50
```

### Permission issues
```bash
sudo chown -R user:user /home/user/excel-compare-app/claude
```

### Nginx errors
```bash
sudo tail -f /var/log/nginx/error.log
```

## Production Checklist

- [ ] Frontend built (`npm run build`)
- [ ] Backend dependencies installed
- [ ] `uploads/` and `results/` directories created
- [ ] PM2 configured and running
- [ ] Nginx configured and running
- [ ] SSL certificate installed
- [ ] Firewall configured
- [ ] PM2 startup configured for auto-restart
