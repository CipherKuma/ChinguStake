#!/bin/bash

echo "🚀 Setting up KAIA Staking Circles LINE MiniDapp..."

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ Created .env file - Please add your LIFF ID"
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo ""
echo "✨ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Add your LIFF ID to the .env file"
echo "2. Run 'npm run dev' to start the development server"
echo "3. Visit http://localhost:3000"
echo ""
echo "To get a LIFF ID:"
echo "1. Go to https://developers.line.biz/"
echo "2. Create a new LIFF app"
echo "3. Copy the LIFF ID and add it to .env"