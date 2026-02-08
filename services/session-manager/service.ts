import fs from 'fs';
import path from 'path';
import { MissionSession, Location } from '../types';

export class SessionManager {
    private static readonly STORAGE_PATH = path.join(process.cwd(), 'data', 'sessions.json');

    private static ensureStorage() {
        const dir = path.dirname(this.STORAGE_PATH);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        if (!fs.existsSync(this.STORAGE_PATH)) fs.writeFileSync(this.STORAGE_PATH, JSON.stringify({}));
    }

    static async startSession(city: string, lat: number, lon: number, role: string): Promise<MissionSession> {
        this.ensureStorage();
        const id = `MIS-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
        const session: MissionSession = {
            id,
            city,
            lat,
            lon,
            role,
            timestamp: Date.now(),
            language: 'English',
        };

        await this.saveSession(session);
        return session;
    }

    static async getSession(id: string): Promise<MissionSession | null> {
        this.ensureStorage();
        const data = JSON.parse(fs.readFileSync(this.STORAGE_PATH, 'utf-8'));
        return data[id] || null;
    }

    static async saveSession(session: MissionSession): Promise<void> {
        this.ensureStorage();
        const data = JSON.parse(fs.readFileSync(this.STORAGE_PATH, 'utf-8'));
        data[session.id] = session;
        fs.writeFileSync(this.STORAGE_PATH, JSON.stringify(data, null, 2));
    }

    static async updateSession(id: string, update: Partial<MissionSession>): Promise<MissionSession | null> {
        const session = await this.getSession(id);
        if (!session) return null;

        const updatedSession = { ...session, ...update };
        await this.saveSession(updatedSession);
        return updatedSession;
    }
}
