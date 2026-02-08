const fetch = require('node-fetch');

async function verifyIntegratedFlow() {
    const baseUrl = 'http://localhost:3000'; // Assuming local dev server

    console.log('--- Phase 1: Risk Computation & Damage Assessment ---');
    const computeRes = await fetch(`${baseUrl}/api/risk/compute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            city: 'New Delhi',
            lat: 28.6139,
            lon: 77.2090,
            language: 'Hindi'
        })
    });

    const computeData = await computeRes.json();
    console.log('Location:', computeData.location.city);
    console.log('Language:', computeData.language);
    console.log('Top Risk:', computeData.risks[0]?.type, computeData.risks[0]?.score + '%');

    if (computeData.damage) {
        console.log('Damage Assessment (Scientific):');
        console.log('- Structural Integrity:', computeData.damage.structural_integrity + '%');
        console.log('- Failure Mechanisms:', computeData.damage.failure_mechanisms.join(', '));
        console.log('- Rescue Priority:', computeData.damage.rescue_priority);
    }

    console.log('\nAI Summary (Translated):', computeData.ai_summary);

    console.log('\n--- Phase 2: Role-Based Safety Protocols ---');
    const safetyRes = await fetch(`${baseUrl}/api/safety/role`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            role: 'Civil Engineer',
            location: 'New Delhi',
            risks: computeData.risks,
            session_id: computeData.session_id // if returned
        })
    });

    const safetyData = await safetyRes.json();
    console.log('Role:', safetyData.role);
    console.log('Safety Protocols (Count):', safetyData.protocols.length);
    console.log('Sample Protocol:', safetyData.protocols[0]);
}

// verifyIntegratedFlow();
console.log('Test script ready. Run with node.');
