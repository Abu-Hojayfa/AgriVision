import { Redirect } from 'expo-router';

/**
 * Placeholder route for the centre tab-bar slot. The Scan tab button opens
 * the full-screen scan flow (app/scan.tsx) directly, so this screen is only
 * reachable by deep link — send those straight to the real flow.
 */
export default function ScanTabPlaceholder() {
  return <Redirect href="/scan" />;
}
