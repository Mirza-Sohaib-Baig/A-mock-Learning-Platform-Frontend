# Profile Visibility Feature

## Overview

The Profile Visibility feature allows users to control which sections of their profile are visible to other users when viewing their public profile. This feature enhances privacy and gives users granular control over their information sharing.

## Features

### Visibility Controls

Users can toggle visibility for the following profile sections:

1. **Profile Information** 🔗

   - LinkedIn URL
   - Website URL
   - Portfolio URL
   - Phone number

2. **Bio** 📝

   - Personal bio and description

3. **Skills & Interests** 🎯

   - Skills and interests list

4. **Learning Goals** 🎓

   - Learning objectives and goals

5. **Employment History** 💼
   - Work experience and career history

### Default Settings

- **Profile Information**: Visible (true)
- **Bio**: Visible (true)
- **Skills & Interests**: Visible (true)
- **Learning Goals**: Visible (true)
- **Employment History**: Hidden (false) - for privacy

## API Integration

### Backend Endpoints Used

- `PUT /profile/visibility` - Update visibility settings
- `GET /profile/user/:userId` - Get filtered public profile
- `GET /profile/visibility/:userId/:section` - Check section visibility

### Frontend Implementation

- **Components**: `src/app/account-settings/profile-visibility/page.tsx`
- **Hooks**: `src/hooks/use-profile-visibility.ts`
- **API**: `src/services/profile-api.ts`
- **Types**: `src/types/profile.ts`

## User Experience

### UI Features

- Toggle switches for each profile section
- Real-time preview of changes
- Save/Reset functionality
- Loading states and error handling
- Informational help text

### Navigation

- Accessible via Account Settings → Profile Visibility
- Integrated into existing account settings sidebar

## Technical Details

### State Management

- Uses React Query for server state management
- Local state for form management
- Optimistic updates with error handling

### Data Flow

1. Load current visibility settings from profile
2. Allow user to toggle individual settings
3. Track changes and enable save button
4. Submit changes to backend API
5. Update local cache and show success message

## Security & Privacy

### Privacy Protection

- Hidden sections return `null` or empty arrays in API responses
- Visibility filtering applied at service layer
- Users always see their complete profile regardless of settings

### Access Control

- Only authenticated users can update their own visibility settings
- Public profile endpoints respect visibility settings
- Section-specific visibility checks available

## Future Enhancements

Potential improvements could include:

- Bulk visibility controls (show/hide all)
- Granular controls within sections
- Temporary visibility settings
- Visibility analytics
- Profile preview functionality
