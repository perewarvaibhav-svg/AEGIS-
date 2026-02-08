import { NextResponse } from 'next/server';
import { SessionManager } from '@/services/session-manager/service';

export async function POST(req: Request) {
    try {
        const { session_id, language } = await req.json();
        if (!session_id || !language) {
            return NextResponse.json({ error: 'Session ID and language required' }, { status: 400 });
        }

        const session = await SessionManager.getSession(session_id);
        if (!session) {
            return NextResponse.json({ error: 'Session not found' }, { status: 404 });
        }

        const updated = await SessionManager.updateSession(session_id, { language });
        return NextResponse.json({ success: true, session: updated });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
