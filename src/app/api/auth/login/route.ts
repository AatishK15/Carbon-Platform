import { NextResponse } from 'next/server';
import { AuthService } from '@/application/services/auth.service';
import { loginSchema } from '@/application/validators';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { user, token } = await AuthService.login(parsed.data);

    const response = NextResponse.json(
      { success: true, data: { user }, message: 'Login successful' }
    );

    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Login failed';
    return NextResponse.json(
      { success: false, error: message },
      { status: 401 }
    );
  }
}
