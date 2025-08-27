# Getting Your Supabase Anon Key

You need to get your Supabase anon key to complete the setup. Follow these steps:

## Steps to Get Your Anon Key:

1. Go to your Supabase project dashboard at https://supabase.com/dashboard/project/qrsdodlbzjghfxoppcsp

2. Click on "Settings" (gear icon) in the left sidebar

3. Click on "API" in the settings menu

4. Under "Project API keys", you'll see two keys:
   - **anon public**: This is what you need (safe for client-side)
   - **service_role secret**: This should never be exposed client-side

5. Copy the **anon public** key

6. Update your `.env` file - replace the placeholder anon key:
   ```
   VITE_SUPABASE_ANON_KEY=your_actual_anon_key_here
   ```

## Current Status

✅ Database tables created
✅ Supabase client configured
✅ Service layers implemented
✅ Components updated to use real data
✅ Development server running

## Testing the Integration

1. Open your browser to http://localhost:3003
2. The app will attempt to connect to Supabase
3. If you see data loading, the integration is working!

## Next Steps

After adding the anon key:

1. Restart the development server:
   ```bash
   npm run dev
   ```

2. Test key features:
   - User authentication with LINE
   - Creating and joining circles
   - Staking positions
   - Achievements and daily rewards
   - Leaderboard updates

## Troubleshooting

If you encounter issues:

1. Check browser console for errors
2. Verify Supabase URL and keys are correct
3. Ensure all tables were created successfully in Supabase
4. Check network tab for failed API calls

## Important Security Note

- Never commit the `.env` file to version control
- The anon key is safe for client-side use
- Keep the service_role key secure and never expose it