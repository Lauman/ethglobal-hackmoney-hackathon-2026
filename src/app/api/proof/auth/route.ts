import { NextRequest, NextResponse } from 'next/server';
import { ReclaimProofRequest } from '@reclaimprotocol/js-sdk';

const APP_ID = process.env.NEXT_PUBLIC_RECLAIM_APP_ID;
const APP_SECRET = process.env.RECLAIM_APP_SECRET;
const PROVIDER_ID_AUTH = process.env.NEXT_PUBLIC_RECLAIM_PROVIDER_ID_AUTH;

export async function POST(request: NextRequest) {
  try {
    // Auth provider doesn't need any parameters - just requires Binance login
    // We still parse the body to accept POST requests properly
    await request.json().catch(() => ({}));

    if (!APP_ID || !APP_SECRET || !PROVIDER_ID_AUTH) {
      console.error('Missing env vars for auth proof:', {
        hasAppId: !!APP_ID,
        hasSecret: !!APP_SECRET,
        hasAuthProvider: !!PROVIDER_ID_AUTH,
      });
      return NextResponse.json(
        { error: 'Auth provider credentials not configured on server' },
        { status: 500 }
      );
    }

    // Create the proof request for authenticated Binance session
    const proofRequest = await ReclaimProofRequest.init(
      APP_ID,
      APP_SECRET,
      PROVIDER_ID_AUTH
    );

    // Get the request URL for QR code
    const requestUrl = await proofRequest.getRequestUrl();

    // Get the status URL for polling
    const statusUrl = proofRequest.getStatusUrl();

    return NextResponse.json({
      requestUrl,
      statusUrl,
    });
  } catch (error) {
    console.error('Error creating auth proof request:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create auth proof request' },
      { status: 500 }
    );
  }
}
