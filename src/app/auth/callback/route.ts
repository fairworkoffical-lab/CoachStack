import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const type = requestUrl.searchParams.get('type');

  if (code) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              request.cookies.set({ name, value, ...options });
            });
          },
        },
      }
    );

    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Password recovery flow → redirect to reset password page
      if (type === 'recovery') {
        return NextResponse.redirect(new URL('/auth/reset-password', requestUrl.origin));
      }

      // After email verification, create institute + profile if not already done
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        // Check if profile already exists (in case of re-verification)
        const { data: existingProfile } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', user.id)
          .single();

        if (!existingProfile) {
          const meta = user.user_metadata;

          // Create institute
          const { data: institute, error: instError } = await supabase
            .from('institutes')
            .insert({
              name: meta.institute_name || 'My Institute',
              owner_name: meta.full_name || '',
              phone: meta.phone || null,
              address: meta.address || null,
              city: meta.city || null,
              state: meta.state || null,
              pincode: meta.pincode || null,
              plan: 'trial',
            })
            .select('id')
            .single();

          if (!instError && institute) {
            // Create profile
            await supabase
              .from('profiles')
              .insert({
                id: user.id,
                institute_id: institute.id,
                full_name: meta.full_name || '',
                role: 'owner',
                email: user.email || '',
              });
          }
        }
      }

      // Redirect to dashboard
      const response = NextResponse.redirect(new URL('/', requestUrl.origin));

      // Transfer cookies from request to response
      const allCookies = request.cookies.getAll();
      for (const cookie of allCookies) {
        response.cookies.set(cookie.name, cookie.value);
      }

      return response;
    }
  }

  // If something went wrong, redirect to login
  return NextResponse.redirect(new URL('/auth/login', requestUrl.origin));
}
