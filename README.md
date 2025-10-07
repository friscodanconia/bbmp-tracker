# BBMP Work Tracker

**Track public works and spending in Bangalore with transparency**

A modern web application that brings transparency to BBMP (Bruhat Bengaluru Mahanagara Palike) work orders and public spending. Search by location, explore wards, and see where your tax money is being spent.

[![Next.js](https://img.shields.io/badge/Next.js-15.5.4-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-green)](https://supabase.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

![BBMP Work Tracker Homepage](docs/screenshot-homepage.png)

## ✨ Features

### 🔍 **Smart Search**
- Search by **address**, **area name**, **PIN code**, **landmark**, or **building name**
- Google Places API integration for real-time location search
- 469 mapped landmarks across Bangalore
- Instant results with autocomplete

### 📊 **Comprehensive Data**
- **14,339** work orders tracked
- **₹10,462 Crores** in public spending
- **243** BBMP wards fully mapped
- Date range: August 2018 - March 2024
- **93.3%** of orders have verified dates

### 🗺️ **Visual Verification**
- Google Street View integration
- Location confidence scores
- Interactive maps for each work order
- Verified, Partially Verified, and Unverified statuses

### 📱 **Modern UX**
- Mobile-first responsive design
- Fast search with loading states
- Clean, professional interface
- Gradient designs and smooth animations

### 🤖 **Automated Monitoring**
- Weekly checks for new data on OpenCity
- GitHub Actions automation (FREE)
- Automatic issue creation when new data found
- Data freshness indicators

### 🔒 **Data Transparency**
- Multi-source data support
- Source badges (OpenCity, Tender, RTI, News)
- Confidence levels (Official, Verified, Unverified)
- Full audit trail

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL database (Supabase recommended)
- Python 3.12+ (for ETL scripts)
- Google Maps API key (optional, for Street View)
- Google Places API key (optional, for enhanced search)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/friscodanconia/bbmp-tracker.git
cd bbmp-tracker
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up Python environment** (for ETL scripts)
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r scripts/requirements.txt
```

4. **Configure environment variables**
```bash
cp .env.example .env.local
```

Edit `.env.local`:
```bash
DATABASE_URL=postgresql://user:password@host:port/database
GOOGLE_PLACES_API_KEY=your_places_api_key_here
GOOGLE_STREET_VIEW_API_KEY=your_streetview_api_key_here
```

5. **Run database migrations**
```bash
# See SETUP.md for detailed database setup
```

6. **Start the development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

---

## 📖 Documentation

- **[SETUP.md](SETUP.md)** - Complete setup guide
- **[BUILD_GUIDE.md](BUILD_GUIDE.md)** - Build and deployment
- **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** - Developer quick start
- **[CHANGELOG_2025-01-07.md](CHANGELOG_2025-01-07.md)** - Recent updates
- **[DATA_SOURCE_MANAGEMENT.md](DATA_SOURCE_MANAGEMENT.md)** - Data transparency system
- **[GOOGLE_PLACES_SETUP.md](GOOGLE_PLACES_SETUP.md)** - Places API setup
- **[LOCATION_TO_WARD_GUIDE.md](LOCATION_TO_WARD_GUIDE.md)** - Location mapping

---

## 🏗️ Tech Stack

### Frontend
- **Next.js 15.5.4** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first styling
- **Heroicons** - Beautiful icons

### Backend
- **Next.js API Routes** - Serverless functions
- **PostgreSQL + PostGIS** - Spatial database (Supabase)
- **Drizzle ORM** - Type-safe database queries

### APIs & Services
- **Google Places API** - Location search
- **Google Street View API** - Visual verification
- **OpenCity.in** - BBMP data source
- **GitHub Actions** - Automated monitoring

### Data Processing
- **Python 3.12** - ETL scripts
- **Pandas** - Data manipulation
- **FuzzyWuzzy** - Fuzzy string matching
- **python-dateutil** - Date parsing

---

## 📊 Project Structure

```
bbmp-tracker/
├── app/                          # Next.js app directory
│   ├── api/                      # API routes
│   │   ├── stats/               # Homepage statistics
│   │   ├── lookup/              # Search endpoint
│   │   ├── location-to-ward/   # Location mapping
│   │   └── wards/              # Ward data
│   ├── components/              # React components
│   │   ├── LocationSearch.tsx  # Main search component
│   │   ├── DataSourceBadge.tsx # Source transparency
│   │   └── VerificationSystem.tsx
│   ├── ward/[id]/              # Ward detail pages
│   ├── work-order/[id]/        # Work order pages
│   └── page.tsx                # Homepage
├── lib/                         # Utilities
│   ├── db.ts                   # Database connection
│   ├── api.ts                  # API configuration
│   └── ward-mapping.ts         # Location mapping
├── scripts/                     # Python ETL scripts
│   ├── load_to_db.py           # Data ingestion
│   ├── fix_work_order_dates.py # Date extraction
│   └── expand_landmarks.py     # Landmark mapping
├── data/                        # Data files
│   ├── raw/                    # Source CSVs
│   └── processed/              # Normalized data
├── drizzle/                     # Database schema
│   └── schema.ts
└── .github/
    └── workflows/
        └── opencity-monitor.yml # Automated monitoring
```

---

## 🔄 Data Pipeline

```
OpenCity CSV → ETL (Python) → PostgreSQL → API → Next.js UI
                    ↓
            fix_work_order_dates.py
            (extracts real dates)
```

**Automated Monitoring**:
- GitHub Actions checks OpenCity weekly
- Creates issue when new data found
- Manual ETL process to ingest

---

## 🎨 Screenshots

### Homepage
![Homepage](docs/screenshot-homepage.png)

### Search Results
![Search Results](docs/screenshot-search.png)

### Work Order Detail
![Work Order Detail](docs/screenshot-detail.png)

---

## 📈 Roadmap

### ✅ Completed (v2.0)
- [x] Location-based search
- [x] Google Places integration
- [x] Visual verification (Street View)
- [x] Automated data monitoring
- [x] Data source transparency system
- [x] Modern UI/UX polish
- [x] 469 landmarks mapped
- [x] Real date extraction

### 🔄 In Progress
- [ ] Tender portal integration
- [ ] RTI data integration

### 📋 Planned
- [ ] Charts & data visualization
- [ ] Ward comparison tool
- [ ] Contractor profiles
- [ ] CSV/Excel export
- [ ] Email notifications
- [ ] Social sharing

---

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) first.

### Development Process
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **BBMP** - For publishing work order data
- **OpenCity.in** - For data accessibility
- **BPAC.in** - For ward boundary data
- **Google Maps Platform** - For location services
- **Vercel** - For hosting (recommended)

---

## 📞 Contact

**Soumyo** - [@friscodanconia](https://github.com/friscodanconia)

Project Link: [https://github.com/friscodanconia/bbmp-tracker](https://github.com/friscodanconia/bbmp-tracker)

---

## ⚠️ Disclaimer

This is an independent project and is not officially affiliated with BBMP or the Government of Karnataka. Data is sourced from publicly available government databases and may not be 100% accurate or up-to-date. Last updated: March 2024.

---

**Built with ❤️ for Bangalore**
