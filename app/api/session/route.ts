import { NextResponse } from 'next/server';
import { SessionManager } from '@/services/session-manager/service';

export async function POST(req: Request) {
    try {
        const { action, city, lat, lon, role, id, update } = await req.json();

        if (action === 'start') {
            if (!city || lat === undefined || lon === undefined) {
                return NextResponse.json({ error: 'City, lat, and lon required' }, { status: 400 });
            }
            const session = await SessionManager.startSession(city, lat, lon, role || 'General User');
            return NextResponse.json(session);
        }

        if (action === 'update') {
            if (!id) return NextResponse.json({ error: 'Session ID required' }, { status: 400 });
            const session = await SessionManager.updateSession(id, update);
            if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });
            return NextResponse.json(session);
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
