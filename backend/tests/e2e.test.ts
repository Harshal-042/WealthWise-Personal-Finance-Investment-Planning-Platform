import assert from 'assert';
import axios from 'axios';
import { ChildProcess, spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

async function runTests() {
  console.log('--- Starting WealthWise Full-Stack Integration Tests ---');

  // 1. Start Flask microservice on isolated test port 5009 and use isolated ephemeral DB
  const flaskPort = 5009;
  process.env.FLASK_SERVICE_URL = `http://127.0.0.1:${flaskPort}`;
  process.env.USE_EPHEMERAL_DB = 'true';

  const { connectDatabase, disconnectDatabase } = await import('../src/config/db.ts');
  const { createApiApp } = await import('../src/app.ts');
  const { seedInitialContent } = await import('../src/utils/seedData.ts');
  const { User } = await import('../src/models/User.ts');

  const venvPython = path.resolve(process.cwd(), 'recommendation-service', '.venv', 'bin', 'python');
  const pythonBin = fs.existsSync(venvPython) ? venvPython : 'python3';

  const flaskProc: ChildProcess = spawn(pythonBin, ['run.py'], {
    cwd: path.resolve(process.cwd(), 'recommendation-service'),
    env: { ...process.env, FLASK_PORT: String(flaskPort), FLASK_HOST: '127.0.0.1' },
    stdio: 'ignore',
  });

  for (let i = 0; i < 20; i++) {
    try {
      const probe = await axios.get(`http://127.0.0.1:${flaskPort}/health`);
      if (probe.data.status === 'ok') break;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }

  // 2. Connect database & start Express API on ephemeral port
  await connectDatabase();
  await seedInitialContent();
  const app = createApiApp();
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  const address = server.address();
  assert(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}/api`;
  const client = axios.create({ baseURL: baseUrl, validateStatus: () => true });

  try {
    // Health check
    const health = await client.get('/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.database, 'connected');
    assert.strictEqual(health.data.recommendationEngine.status, 'connected');

    // Register normal user
    const uniqueEmail = `test.user.${Date.now()}@example.com`;
    const reg = await client.post('/auth/register', {
      name: 'Test Investor',
      email: uniqueEmail,
      password: 'Password123!',
    });
    assert.strictEqual(reg.status, 201);
    assert.strictEqual(reg.data.user.role, 'user');
    const userToken = reg.data.token;

    // Duplicate registration blocked
    const dup = await client.post('/auth/register', {
      name: 'Duplicate',
      email: uniqueEmail,
      password: 'Password123!',
    });
    assert.strictEqual(dup.status, 409);

    // Protected route rejects unauthenticated access
    const unauth = await client.get('/financial-profile');
    assert.strictEqual(unauth.status, 401);

    // Role authorization rejects normal user on admin route
    const forbidden = await client.get('/admin/stats', {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.strictEqual(forbidden.status, 403);

    // Save Financial Profile & verify validation
    const invalidProf = await client.put(
      '/financial-profile',
      { age: 15, monthlyIncome: 500 },
      { headers: { Authorization: `Bearer ${userToken}` } }
    );
    assert.strictEqual(invalidProf.status, 400);

    const validProf = await client.put(
      '/financial-profile',
      {
        age: 29,
        occupation: 'Analyst',
        monthlyIncome: 110000,
        monthlyExpenses: 45000,
        existingSavings: 350000,
        existingInvestments: 150000,
        monthlyInvestableAmount: 40000,
        riskAppetite: 'High',
        investmentHorizonYears: 12,
        primaryGoal: 'Wealth Creation',
        preferredInvestmentAmount: 100000,
      },
      { headers: { Authorization: `Bearer ${userToken}` } }
    );
    assert.strictEqual(validProf.status, 200);

    // Express -> Python Flask recommendation generation & MongoDB persistence
    const rec = await client.post(
      '/recommendations/generate',
      {},
      { headers: { Authorization: `Bearer ${userToken}` } }
    );
    assert.strictEqual(rec.status, 201);
    assert.strictEqual(rec.data.recommendation.topRecommendations.length, 3);
    assert.strictEqual(rec.data.recommendation.allScores.length, 5);

    // Financial Health check
    const fh = await client.get('/financial-health', {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.strictEqual(fh.status, 200);
    assert(fh.data.report.overallScore > 0);

    // Calculators
    const sip = await client.post('/calculators/sip', {
      monthlyInvestment: 10000,
      annualReturnPct: 12,
      durationYears: 10,
    });
    assert.strictEqual(sip.status, 200);
    assert.strictEqual(sip.data.result.totalInvested, 1200000);
    assert(sip.data.result.maturityValue > 2200000);

    // Goals CRUD & contribution
    const goalCreate = await client.post(
      '/goals',
      {
        title: 'Test Emergency Fund',
        category: 'Emergency Fund',
        targetAmount: 300000,
        currentSavedAmount: 100000,
        monthlyContribution: 20000,
        targetDate: '2028-01-01',
      },
      { headers: { Authorization: `Bearer ${userToken}` } }
    );
    assert.strictEqual(goalCreate.status, 201);
    const goalId = goalCreate.data.goal.id;

    const contrib = await client.post(
      `/goals/${goalId}/contribute`,
      { amount: 50000, note: 'Bonus deposit' },
      { headers: { Authorization: `Bearer ${userToken}` } }
    );
    assert.strictEqual(contrib.status, 200);
    assert.strictEqual(contrib.data.goal.currentSavedAmount, 150000);

    const delGoal = await client.delete(`/goals/${goalId}`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.strictEqual(delGoal.status, 200);

    // Learning & Advisors
    const learn = await client.get('/learning?category=Mutual+Funds');
    assert.strictEqual(learn.status, 200);
    assert(learn.data.articles.length >= 1);

    const advisors = await client.get('/advisors');
    assert.strictEqual(advisors.status, 200);
    assert(advisors.data.advisors.length >= 3);

    // Demo user session endpoint + seeded workspace + role isolation
    const demoRes = await client.post('/auth/demo-user');
    assert.strictEqual(demoRes.status, 200);
    assert.strictEqual(demoRes.data.user.role, 'user');
    assert.strictEqual(demoRes.data.user.email, 'aarav.sharma@wealthwise.demo');
    assert(demoRes.data.demoCredentials?.temporaryPassword);
    const demoToken = demoRes.data.token;

    const demoLogin = await client.post('/auth/login', {
      email: demoRes.data.demoCredentials.email,
      password: demoRes.data.demoCredentials.temporaryPassword,
    });
    assert.strictEqual(demoLogin.status, 200);

    const demoGoals = await client.get('/goals', {
      headers: { Authorization: `Bearer ${demoToken}` },
    });
    assert.strictEqual(demoGoals.status, 200);
    assert(demoGoals.data.goals.length >= 3);

    const demoAdminBlocked = await client.get('/admin/stats', {
      headers: { Authorization: `Bearer ${demoToken}` },
    });
    assert.strictEqual(demoAdminBlocked.status, 403);

    const adminStat = await client.get('/auth/admin-status');
    assert.strictEqual(adminStat.status, 200);
    assert.strictEqual(typeof adminStat.data.adminClaimed, 'boolean');

    // Cleanup test user
    await User.deleteOne({ email: uniqueEmail });

    console.log('ALL FULL-STACK INTEGRATION TESTS PASSED!');
  } finally {
    server.close();
    flaskProc.kill('SIGTERM');
    await disconnectDatabase();
  }
}

runTests().catch((err) => {
  console.error('Integration Test Failed:', err);
  process.exit(1);
});
