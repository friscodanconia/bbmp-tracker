# GitHub Repository Setup Guide

## 📝 Steps to Push to GitHub

### 1. Create GitHub Repository

1. Go to [https://github.com/new](https://github.com/new)
2. Fill in the details:
   - **Repository name**: `bbmp-tracker`
   - **Description**: "Track BBMP work orders and public spending in Bangalore with transparency"
   - **Visibility**: Public (recommended) or Private
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
3. Click "Create repository"

### 2. Initialize Git Repository

Open terminal in the project directory and run:

```bash
cd "/Users/Soumyo/Documents/BBMP Tracker"

# Initialize git repository
git init

# Add all files
git add .

# Make initial commit
git commit -m "Initial commit: BBMP Work Tracker v2.0

- Location-based search with Google Places integration
- 14,339 work orders tracked (Aug 2018 - Mar 2024)
- 243 wards and 469 landmarks mapped
- Google Street View verification
- Automated OpenCity monitoring via GitHub Actions
- Modern UI/UX with gradients and animations
- Data source transparency system
- Real date extraction (93.3% coverage)
"
```

### 3. Connect to GitHub

```bash
# Add remote repository (replace USERNAME with your GitHub username)
git remote add origin https://github.com/friscodanconia/bbmp-tracker.git

# Verify remote was added
git remote -v
```

### 4. Push to GitHub

```bash
# Push to main branch
git branch -M main
git push -u origin main
```

### 5. Verify Upload

Visit: https://github.com/friscodanconia/bbmp-tracker

You should see all your files uploaded!

---

## 🔧 Alternative: Using GitHub CLI

If you have GitHub CLI installed:

```bash
cd "/Users/Soumyo/Documents/BBMP Tracker"

# Create repo and push in one command
gh repo create bbmp-tracker --public --source=. --remote=origin --push

# Follow the prompts
```

---

## ⚠️ Important Notes

### Files to Check Before Pushing

1. **`.env.local`** - Make sure it's in `.gitignore` (it is!)
2. **API Keys** - Double-check no API keys are in code
3. **Database URL** - Ensure it's only in `.env.local`
4. **Large CSV files** - They're ignored by `.gitignore`

### After Pushing

1. Go to repository settings → Secrets and variables → Actions
2. Add these secrets if you plan to deploy:
   - `DATABASE_URL`
   - `GOOGLE_PLACES_API_KEY`
   - `GOOGLE_STREET_VIEW_API_KEY`

---

## 📋 Repository Settings Recommendations

### About Section
- **Description**: "Track BBMP work orders and public spending in Bangalore with transparency"
- **Website**: (Your deployment URL when ready)
- **Topics**: `bbmp`, `bangalore`, `transparency`, `nextjs`, `typescript`, `civic-tech`, `open-data`

### Features
- ✅ Issues
- ✅ Discussions (optional)
- ✅ Projects (optional)
- ✅ Wiki (optional)

### Branch Protection (Optional)
For `main` branch:
- ✅ Require pull request reviews
- ✅ Require status checks to pass
- ✅ Require branches to be up to date

---

## 🚀 Enable GitHub Actions

Your OpenCity monitor workflow will automatically work once pushed!

1. Go to Actions tab
2. Click "I understand my workflows, go ahead and enable them"
3. The workflow will run weekly or can be manually triggered

---

## 📸 Add Screenshots (Optional)

Create a `docs/` folder and add screenshots:

```bash
mkdir docs
# Add your screenshots:
# - screenshot-homepage.png
# - screenshot-search.png
# - screenshot-detail.png
```

Then commit and push:

```bash
git add docs/
git commit -m "Add screenshots"
git push
```

---

## 🏷️ Create First Release

After verifying everything works:

```bash
# Create and push a tag
git tag -a v2.0 -m "Version 2.0: Major UI/UX update with location search"
git push origin v2.0
```

Then create a release on GitHub:
1. Go to Releases → Draft a new release
2. Choose tag: v2.0
3. Title: "BBMP Work Tracker v2.0"
4. Description: Copy from CHANGELOG_2025-01-07.md
5. Publish release

---

## 🔄 Future Updates

When you make changes:

```bash
git add .
git commit -m "Your commit message"
git push
```

---

## 📞 Troubleshooting

### Issue: "Permission denied (publickey)"
**Solution**: Use HTTPS instead of SSH or set up SSH keys

### Issue: "Large files"
**Solution**: Make sure `.gitignore` includes `data/raw/*.csv`

### Issue: "Remote already exists"
**Solution**: 
```bash
git remote remove origin
git remote add origin https://github.com/friscodanconia/bbmp-tracker.git
```

---

## ✅ Checklist

Before pushing:
- [ ] `.env.local` is in `.gitignore`
- [ ] No sensitive data in code
- [ ] README.md is complete
- [ ] CHANGELOG_2025-01-07.md is added
- [ ] GitHub repository is created

After pushing:
- [ ] Verify all files are uploaded
- [ ] Check GitHub Actions tab
- [ ] Add repository topics
- [ ] Update repository description
- [ ] Create first release (optional)

---

**You're all set! 🎉**

Your BBMP Work Tracker is now on GitHub and ready to share with the world!

