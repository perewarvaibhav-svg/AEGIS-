import { NextResponse } from 'next/server';
import { SessionManager } from '@/services/session-manager/service';

export async function GET(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await SessionManager.getSession(params.id);
        if (!session) {
            return NextResponse.json({ error: 'Session not found' }, { status: 404 });
        }
        return NextResponse.json(session);
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
