import { NextResponse } from 'next/server';
import { WarRoomEngine } from '@/services/war-room-engine/service';

export async function POST(req: Request) {
    try {
        const { locations } = await req.json();

        if (!locations || !Array.isArray(locations) || locations.length === 0) {
            return NextResponse.json({ error: 'Array of locations required' }, { status: 400 });
        }

        const result = await WarRoomEngine.analyzeMultiple(locations);

        return NextResponse.json(result);
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
