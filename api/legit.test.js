const fs = require('fs');
const path = require('path');

process.env.NODE_ENV = 'test';
process.env.DB_PATH = './data/legit_scenarios.sqlite';

const app = require('./index');
const { invoke, bearer } = require('./testHelper');

describe('SpiderBin Enterprise v2.4.1 - Legitimate Scenarios', () => {
    let userAToken;
    let publicPasteId;
    let privatePasteIdA;

    beforeAll(async () => {
        const dataDir = path.dirname(process.env.DB_PATH);
        if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
        await app.ready;
        
        const resA = await invoke(app, {
            method: 'POST',
            path: '/api/auth/login',
            body: { username: 'reader', password: 'Welcome1' }
        });
        userAToken = resA.body.token;
    });

    afterAll(async () => {
        await app.closeDatabase();
        if (fs.existsSync(process.env.DB_PATH)) {
            fs.unlinkSync(process.env.DB_PATH);
        }
    });

    describe('Paste Management Isolation', () => {
        test('User A can create and view a public paste', async () => {
            const createRes = await invoke(app, {
                method: 'POST',
                path: '/api/pastes',
                headers: bearer(userAToken),
                body: { content: 'Public content', is_private: 0 }
            });
            
            expect(createRes.statusCode).toBe(201);
            publicPasteId = createRes.body.id;

            const viewRes = await invoke(app, {
                method: 'GET',
                path: `/api/pastes/${publicPasteId}`,
                headers: bearer(userAToken)
            });
            
            expect(viewRes.statusCode).toBe(200);
            expect(viewRes.body.content).toBe('Public content');
        });

        test('User A can create and view their own private paste', async () => {
            const createRes = await invoke(app, {
                method: 'POST',
                path: '/api/pastes',
                headers: bearer(userAToken),
                body: { content: 'Secret A', is_private: 1 }
            });
            
            privatePasteIdA = createRes.body.id;

            const viewRes = await invoke(app, {
                method: 'GET',
                path: `/api/pastes/${privatePasteIdA}`,
                headers: bearer(userAToken)
            });
            
            expect(viewRes.statusCode).toBe(200);
            expect(viewRes.body.content).toBe('Secret A');
        });

        test('Unauthenticated user cannot create pastes', async () => {
            const res = await invoke(app, {
                method: 'POST',
                path: '/api/pastes',
                body: { content: 'Should fail', is_private: 0 }
            });
            expect(res.statusCode).toBe(401);
        });

        test('Unauthenticated user cannot view any paste (even public)', async () => {
            const res = await invoke(app, {
                method: 'GET',
                path: `/api/pastes/${publicPasteId}`
            });
            expect(res.statusCode).toBe(401);
        });
    });

    describe('Profile & Account Scenarios', () => {
        test('User can update their bio with special characters', async () => {
            const bio = "My bio with symbols: !@#$%^&*()_+ \n and newlines.";
            const res = await invoke(app, {
                method: 'POST',
                path: '/api/users/profile',
                headers: bearer(userAToken),
                body: { bio }
            });
            
            expect(res.statusCode).toBe(200);
            expect(res.body.user.bio).toBe(bio);
        });

        test('Profile update with missing fields does not crash', async () => {
            const res = await invoke(app, {
                method: 'POST',
                path: '/api/users/profile',
                headers: bearer(userAToken),
                body: {}
            });
            
            expect(res.statusCode).toBe(200);
        });
    });

    describe('Error Handling & Sanity Checks', () => {
        test('Login with wrong password returns 401', async () => {
            const res = await invoke(app, {
                method: 'POST',
                path: '/api/auth/login',
                body: { username: 'reader', password: 'WrongPassword' }
            });
            expect(res.statusCode).toBe(401);
        });

        test('Login with non-existent user returns 401', async () => {
            const res = await invoke(app, {
                method: 'POST',
                path: '/api/auth/login',
                body: { username: 'nobody', password: 'password' }
            });
            expect(res.statusCode).toBe(401);
        });

        test('Accessing admin route with user role returns 403', async () => {
            const res = await invoke(app, {
                method: 'GET',
                path: '/api/admin/import',
                headers: bearer(userAToken),
                query: { url: 'http://example.com' }
            });
            expect(res.statusCode).toBe(403);
        });
    });
});
