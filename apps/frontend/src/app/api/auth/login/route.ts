import { NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const BASE_COOKIE_CONFIG = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const backendResponse = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await backendResponse.json();

    if (!backendResponse.ok) {
      return NextResponse.json(
        { message: data?.message || 'Invalid credentials' },
        { status: backendResponse.status },
      );
    }

    const response = NextResponse.json({
      user: data.user,
      subscription: data.subscription,
      needsSubscriptionPrompt: data.needsSubscriptionPrompt,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });

    response.cookies.set('accessToken', data.accessToken, {
      ...BASE_COOKIE_CONFIG,
      maxAge: 60 * 60, // 1 hour
    });

    response.cookies.set('refreshToken', data.refreshToken, {
      ...BASE_COOKIE_CONFIG,
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    console.error('Login route error:', error);
    return NextResponse.json({ message: 'Login failed' }, { status: 500 });
  }
}


