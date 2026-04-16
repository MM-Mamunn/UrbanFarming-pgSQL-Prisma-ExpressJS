/**
 * Benchmark Script - Tests API response times
 * Run: npx ts-node src/benchmark.ts
 * Make sure the server is running first!
 */

const BASE_URL = "http://localhost:3000/api";

interface BenchmarkResult {
  endpoint: string;
  method: string;
  statusCode: number;
  responseTime: number;
}

async function benchmark(method: string, url: string, body?: any, token?: string): Promise<BenchmarkResult> {
  const headers: any = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const start = performance.now();
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const end = performance.now();

  return {
    endpoint: `${method} ${url.replace(BASE_URL, "")}`,
    method,
    statusCode: res.status,
    responseTime: Math.round((end - start) * 100) / 100,
  };
}

async function run() {
  console.log("🚀 Starting API Benchmark...\n");

  const results: BenchmarkResult[] = [];

  // Auth - Login
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@urbanfarm.com", password: "password123" }),
  });
  const loginData = await loginRes.json();
  const token = loginData.data?.token;

  if (!token) {
    console.log("❌ Could not login. Make sure the server is running and seeded.");
    return;
  }

  // Benchmark endpoints
  results.push(await benchmark("POST", `${BASE_URL}/auth/login`, { email: "admin@urbanfarm.com", password: "password123" }));
  results.push(await benchmark("GET", `${BASE_URL}/auth/me`, undefined, token));
  results.push(await benchmark("GET", `${BASE_URL}/produces?page=1&limit=10`));
  results.push(await benchmark("GET", `${BASE_URL}/produces?page=1&limit=50`));
  results.push(await benchmark("GET", `${BASE_URL}/rental-spaces?page=1&limit=10`));
  results.push(await benchmark("GET", `${BASE_URL}/posts?page=1&limit=10`));
  results.push(await benchmark("GET", `${BASE_URL}/admin/vendors`, undefined, token));
  results.push(await benchmark("GET", `${BASE_URL}/admin/users`, undefined, token));
  results.push(await benchmark("GET", `${BASE_URL}/plants`, undefined, token));
  results.push(await benchmark("GET", `${BASE_URL}/health`));

  // Print results
  console.log("=" .repeat(70));
  console.log("BENCHMARK RESULTS");
  console.log("=".repeat(70));
  console.log(`${"Endpoint".padEnd(40)} ${"Status".padEnd(8)} ${"Time (ms)".padEnd(10)}`);
  console.log("-".repeat(70));

  let totalTime = 0;
  for (const r of results) {
    totalTime += r.responseTime;
    console.log(`${r.endpoint.padEnd(40)} ${String(r.statusCode).padEnd(8)} ${r.responseTime}ms`);
  }

  console.log("-".repeat(70));
  console.log(`Average response time: ${(totalTime / results.length).toFixed(2)}ms`);
  console.log(`Total requests: ${results.length}`);
  console.log("=".repeat(70));
}

run().catch(console.error);
