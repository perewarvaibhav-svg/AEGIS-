import { NextResponse } from 'next/server';
import { AiEngine } from '@/services/ai-engine/service';
import { SessionManager } from '@/services/session-manager/service';

export async function POST(req: Request) {
    try {
        const { role, location, risks, session_id } = await req.json();

        if (!role || !location || !risks) {
            return NextResponse.json({ error: 'Role, location, and risks are required' }, { status: 400 });
        }

        let language = 'English';
        if (session_id) {
            const session = await SessionManager.getSession(session_id);
            if (session) language = session.language;
        }

        const protocols = await AiEngine.generateRoleSafetyProtocols(role, location, risks, language);

        return NextResponse.json({
            role,
            location,
            language,
            protocols
        });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
