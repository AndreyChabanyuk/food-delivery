import { NextResponse, type NextRequest } from 'next/server'

const SESSION_COOKIE = 'food_delivery_access'

export function proxy(request: NextRequest) {
	if (!request.cookies.get(SESSION_COOKIE)?.value) {
		return NextResponse.redirect(new URL('/authorization/login', request.url))
	}

	return NextResponse.next()
}

export const config = {
	matcher: ['/profile/:path*'],
}
