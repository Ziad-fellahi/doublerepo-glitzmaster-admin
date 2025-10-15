# Admin Panel Dashboard

A modern, responsive admin panel built with Next.js, TypeScript, and Tailwind CSS. This dashboard provides a clean interface for managing orders with real-time statistics and data visualization.

## Features

- 🎨 **Modern UI Design**: Clean, professional interface with gradients and shadows
- 📱 **Responsive Layout**: Works seamlessly on desktop, tablet, and mobile devices
- 🔍 **Search Functionality**: Search orders by ID or product name
- 📊 **Order Statistics**: Summary cards showing new, pending, and delivered orders
- 📋 **Order Management**: Comprehensive table with filtering and status indicators
- 🎯 **Interactive Navigation**: Sidebar navigation with active state indicators
- ⚡ **Fast Performance**: Built with Next.js 15 and optimized for speed

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Icons**: Emoji-based icons for simplicity
- **Font**: Geist Sans & Geist Mono

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd admin-panel
```

2. Install dependencies:

```bash
npm install
```

3. Run the development server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/
│   ├── globals.css          # Global styles and Tailwind imports
│   ├── layout.tsx           # Root layout component
│   └── page.tsx            # Main dashboard page
└── components/
    ├── Header.tsx          # Top header with search and navigation
    ├── OrdersTable.tsx     # Orders data table with filtering
    ├── Sidebar.tsx         # Navigation sidebar
    └── SummaryCards.tsx    # Statistics summary cards
```

## Components

### Header

- Date display
- Search functionality
- User profile and notifications

### Sidebar

- Navigation menu
- Active state management
- Upgrade plan section

### Summary Cards

- New Orders (245)
- Pending Orders (123)
- Delivered Orders (150)
- Each with trend indicators

### Orders Table

- Comprehensive order listing
- Status filtering tabs
- Responsive design
- Interactive status badges

## Customization

### Colors

The design uses a indigo and blue color scheme. You can customize colors by modifying the Tailwind classes in the components.

### Data

Replace the mock data in `OrdersTable.tsx` with real data from your API or database.

### Navigation

Add or modify navigation items in the `Sidebar.tsx` component.

## Build & Deploy

### Build for Production

```bash
npm run build
```

### Start Production Server

```bash
npm start
```

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).
