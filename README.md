# Split-iT 💸

A modern, decentralized expense tracking and settlement application built with React and Vite. Split expenses with friends, scan receipts with AI, and settle debts using cryptocurrency.

![Split-iT Banner](https://img.shields.io/badge/Split--iT-Expense%20Tracker-blue?style=for-the-badge)

## ✨ Features

### 📊 **Smart Expense Management**
- **AI-Powered Receipt Scanner** - Upload receipts and let AI extract merchant, amount, date, and category
- **Manual Entry** - Quick expense entry with custom split options
- **Category Tracking** - Organize expenses by Food, Transport, Entertainment, Shopping, Utilities, and more

### 👥 **Group Expense Splitting**
- **Create Groups** - Organize expenses with roommates, trips, or events
- **Equal Split** - Automatically divide expenses among group members
- **Custom Split** - Itemized splitting for shared vs personal items
- **Real-time Calculations** - See who owes what instantly

### 🔐 **Authentication System**
- **Secure Login/Signup** - Password hashing and session management
- **User Profiles** - Personalized dashboard experience
- **Persistent Sessions** - Stay logged in across browser sessions

### 💎 **Trust Score Gamification**
- **Earn Points** - Build reputation through timely payments
- **Trust Tiers** - Diamond, Platinum, Gold, Silver, Bronze rankings
- **Visual Progress** - Track your score with animated indicators

### 🆘 **SOS Peer Liquidity (P2P Lending)**
- **Request Quick Loans** - Get help from friends when needed
- **Approve/Decline Requests** - Review loan requests with trust score info
- **Track Repayments** - Monitor active loans and history

### 🔗 **Web3 Integration**
- **MetaMask Wallet** - Connect your crypto wallet
- **IPFS Storage** - Receipts stored on decentralized storage
- **ETH Settlements** - Pay debts using cryptocurrency

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite
- **Styling**: CSS3 with CSS Variables, Glassmorphism design
- **Icons**: Lucide React
- **AI/OCR**: Tesseract.js, Google Gemini API
- **Storage**: IPFS (Pinata), LocalStorage
- **Web3**: MetaMask, Ethereum

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/split-it.git

# Navigate to project directory
cd split-it

# Install dependencies
npm install

# Start development server
npm run dev
```

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_PINATA_API_KEY=your_pinata_api_key
VITE_PINATA_SECRET_KEY=your_pinata_secret_key
```

## 📱 Screenshots

### Dashboard
- Clean overview of expenses and balances
- Quick action buttons for common tasks
- Trust score display

### Add Expense
- Smart Scanner with OCR
- Manual entry with custom split
- Group assignment

### Groups
- Member management
- Expense history per group
- Settlement tracking

## 🏗️ Project Structure

```
split-it/
├── src/
│   ├── components/       # React components
│   │   ├── AuthPage.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Groups.jsx
│   │   ├── Header.jsx
│   │   ├── ReceiptScanner.jsx
│   │   ├── SettleUp.jsx
│   │   ├── Sidebar.jsx
│   │   ├── SOSLending.jsx
│   │   └── TrustScore.jsx
│   ├── services/         # Business logic
│   │   ├── authService.js
│   │   ├── aiService.js
│   │   ├── ipfsService.js
│   │   ├── lendingService.js
│   │   ├── ocrService.js
│   │   └── trustScoreService.js
│   ├── utils/            # Utilities
│   │   ├── currency.js
│   │   └── mockData.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## 🎨 Design System

The app uses a custom design system with:
- **Dark Theme** - Easy on the eyes
- **Glassmorphism** - Modern frosted glass effects
- **Gradient Accents** - Blue to purple gradients
- **Responsive Layout** - Works on all screen sizes

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Built with ❤️ for better expense management

---

**Split-iT** - *Split expenses, not friendships!* 💰
