# Testing Dynamic Learner Dashboard

## 🧪 Quick Test Commands

### 1. Start Development Server

```bash
cd stellar-lms-frontend
npm run start:dev
```

### 2. Test API Endpoints (Backend)

**Note:** Replace `${API_URL}` with your `NEXT_PUBLIC_API_URL` environment variable value.

```bash
# Test complete dashboard
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  ${API_URL}/learner/dashboard

# Test activity hours
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  ${API_URL}/learner/dashboard/activity-hours

# Test with year filter
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  "${API_URL}/learner/dashboard/activity-hours?filterBy=year&year=2024"

# Test enrolled courses
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  ${API_URL}/learner/dashboard/enrolled-courses

# Test overview
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  ${API_URL}/learner/dashboard/overview

# Test resume course
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  ${API_URL}/learner/dashboard/resume-course
```

### 3. Frontend Testing

#### Access Dashboard

- Navigate to: `http://localhost:3000/home`
- Login with valid credentials
- Observe dynamic data loading

#### Test Scenarios

**✅ Normal Operation:**

- All components should show loading spinners briefly
- Data should populate from API calls
- Activity chart should have working dropdown filter
- Enrolled courses should show real progress bars
- Overview cards should display actual counts

**✅ API Failure Handling:**

- Disconnect from backend/internet
- Components should show error messages
- Fallback to mock data should work
- No broken UI elements

**✅ Loading States:**

- Slow down network (Chrome DevTools → Network → Slow 3G)
- All components should show loading indicators
- UI should remain responsive

## 🔍 What to Look For

### Activity Hours Chart

- [ ] Shows loading spinner initially
- [ ] Dropdown filter works (12 Months/Current Month)
- [ ] Chart bars render with proper heights
- [ ] Hover tooltips show time spent
- [ ] Error fallback shows if API fails

### Enrolled Courses Section

- [ ] Loading indicator appears first
- [ ] Real courses load with progress bars
- [ ] Course cards show instructor names
- [ ] "View All" button is present
- [ ] Responsive grid (2-3 columns based on screen)

### Overview Cards

- [ ] Three cards: Ongoing, Certificate, Completed
- [ ] Numbers update from API data
- [ ] Loading state for all cards
- [ ] Proper icons and colors maintained

### Resume Course Banner

- [ ] Shows current course from API
- [ ] "Resume Course" button works
- [ ] Gradient background maintained
- [ ] Shows "No course in progress" if none
- [ ] Loading state with spinner

## 🐛 Common Issues & Solutions

### Issue: "Failed to load" errors

**Solution:** Check if backend is running and accessible via NEXT_PUBLIC_API_URL

```bash
# Check backend status (replace ${API_URL} with your NEXT_PUBLIC_API_URL value)
curl ${API_URL}/health
```

### Issue: Authentication errors

**Solution:** Ensure JWT token is valid

```bash
# Check token in localStorage
console.log(localStorage.getItem('access_token'))
```

### Issue: CORS errors

**Solution:** Verify NEXT_PUBLIC_API_URL environment variable

```bash
# Check .env.local file
echo $NEXT_PUBLIC_API_URL
```

### Issue: Components show mock data

**Solution:** This is expected behavior when API fails - it's the fallback system working correctly

## 📊 Expected API Response Formats

### Activity Hours Response

```json
{
  "data": [
    {
      "date": "2024-01-01",
      "hours": 85.5
    }
  ],
  "totalHours": 1247.5,
  "averageDailyHours": 3.42
}
```

### Enrolled Courses Response

```json
[
  {
    "courseId": "uuid",
    "title": "React Development",
    "imageUrl": "https://example.com/image.jpg",
    "progressPercentage": 45,
    "enrollmentDate": "2024-01-01T00:00:00Z",
    "status": "enrolled",
    "instructorName": "Jane Smith",
    "level": "Intermediate",
    "duration": 60
  }
]
```

### Overview Response

```json
{
  "ongoingCourses": 3,
  "certificates": 2,
  "completedCourses": 5
}
```

## ✅ Success Criteria

**The implementation is working correctly when:**

1. **Data Loading**: All components show real data from API
2. **Error Handling**: Graceful fallbacks when API is unavailable
3. **Loading States**: Smooth loading indicators throughout
4. **Interactivity**: Filters and navigation work properly
5. **Responsiveness**: Layout adapts to different screen sizes
6. **Performance**: Fast loading with proper caching

## 🚀 Ready for Production

Once all tests pass, the dynamic learner dashboard is ready for production deployment!
