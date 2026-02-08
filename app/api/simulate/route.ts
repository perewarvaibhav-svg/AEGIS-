import { NextResponse } from 'next/server';
import { SimulationEngine } from '@/services/simulation-engine/service';

export async function POST(req: Request) {
    try {
        const { environmental_base, simulation_input } = await req.json();

        if (!environmental_base || !simulation_input) {
            return NextResponse.json({ error: 'Base environment and simulation input required' }, { status: 400 });
        }

        const { weather, satellite, seismic } = environmental_base;

        const result = SimulationEngine.runSimulation(
            weather,
            satellite,
            seismic,
            simulation_input
        );

        return NextResponse.json(result);
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
