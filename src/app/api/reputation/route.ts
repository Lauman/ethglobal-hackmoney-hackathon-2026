import { NextRequest, NextResponse } from 'next/server';

const SEARCH_URL = 'https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search';
const MAX_PAGES = 10;
const ROWS_PER_PAGE = 20;
const VALID_FIATS = ['ARS', 'BRL', 'USD', 'EUR', 'COP', 'MXN', 'VES', 'CLP', 'PEN'];

interface BinanceAdvertiser {
  userNo: string;
  nickName: string;
  monthFinishRate: number;
  positiveRate: number;
  monthOrderCount: number;
  userGrade: number;
  userType: string;
  userIdentity: string;
  isBlocked: boolean;
}

interface SearchResult {
  advertiser: BinanceAdvertiser;
}

export async function POST(request: NextRequest) {
  try {
    const { advertiserNo, fiat } = await request.json();

    if (!advertiserNo || typeof advertiserNo !== 'string') {
      return NextResponse.json(
        { error: 'Advertiser No is required' },
        { status: 400 }
      );
    }

    if (fiat && !VALID_FIATS.includes(fiat)) {
      return NextResponse.json(
        { error: 'Invalid fiat currency' },
        { status: 400 }
      );
    }

    const fiats = fiat ? [fiat] : ['ARS'];
    const tradeTypes: Array<'BUY' | 'SELL'> = ['BUY', 'SELL'];

    for (const f of fiats) {
      for (const tt of tradeTypes) {
        for (let page = 1; page <= MAX_PAGES; page++) {
          const body = {
            page,
            rows: ROWS_PER_PAGE,
            asset: 'USDT',
            tradeType: tt,
            fiat: f,
          };

          const response = await fetch(SEARCH_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          });

          if (!response.ok) continue;

          const data = await response.json();
          const ads: SearchResult[] = data.data || [];

          if (ads.length === 0) break;

          const match = ads.find(
            (ad) => ad.advertiser?.userNo === advertiserNo
          );

          if (match) {
            const adv = match.advertiser;
            const monthFinishRate = adv.monthFinishRate ?? 0;
            const positiveRateRaw = adv.positiveRate ?? 0;

            return NextResponse.json({
              found: true,
              data: {
                userNo: adv.userNo,
                completionRate: monthFinishRate > 1 ? 100 : Math.round(monthFinishRate * 100),
                positiveRate: positiveRateRaw > 1 ? 100 : Math.round(positiveRateRaw * 100),
                monthlyOrders: adv.monthOrderCount || 0,
                merchantVerified: adv.userType === 'merchant',
                merchantTier: adv.userIdentity || '',
                userGrade: adv.userGrade || 0,
                accountActive: !adv.isBlocked,
              },
            });
          }
        }
      }
    }

    return NextResponse.json({
      found: false,
      data: null,
      message: 'Merchant not found in active ads. They may not have active listings for the selected currency.',
    });
  } catch (error) {
    console.error('Error fetching reputation data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reputation data' },
      { status: 500 }
    );
  }
}
