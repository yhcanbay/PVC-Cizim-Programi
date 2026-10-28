import fs from 'node:fs/promises';

const input = process.argv[2] || 'PvcApp/target/dependencies.json';
const output = process.argv[3] || 'PvcApp/target/security-advisories.json';
const tree = JSON.parse(await fs.readFile(input, 'utf8'));
const dependencies = new Map();
function collect(node, excluded = false) {
    excluded ||= ['test', 'provided', 'system'].includes(node.scope);
    if (node !== tree && !excluded) {
        const key = `${node.groupId}:${node.artifactId}@${node.version}`;
        dependencies.set(key, { name: `${node.groupId}:${node.artifactId}`, version: node.version });
    }
    for (const child of node.children || []) collect(child, excluded);
}
collect(tree);
const packages = [...dependencies.values()];
const advisories = [];
for (let offset = 0; offset < packages.length; offset += 100) {
    const batch = packages.slice(offset, offset + 100);
    const response = await fetch('https://api.osv.dev/v1/querybatch', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(30000),
        body: JSON.stringify({ queries: batch.map(p => ({ package: { ecosystem: 'Maven', name: p.name }, version: p.version })) }),
    });
    if (!response.ok) throw new Error(`OSV query failed (${response.status}); dependency verification is incomplete.`);
    const data = await response.json();
    for (let i = 0; i < batch.length; i++) {
        for (const vulnerability of data.results[i]?.vulns || []) {
            advisories.push({ ...batch[i], id: vulnerability.id, source: `https://osv.dev/vulnerability/${encodeURIComponent(vulnerability.id)}` });
        }
    }
}
await fs.writeFile(output, JSON.stringify({ checkedAt: new Date().toISOString(), runtimePackages: packages.length, advisories }, null, 2) + '\n');
console.log(JSON.stringify({ runtimePackages: packages.length, advisoryCount: advisories.length, output }));
if (advisories.length) {
    for (const advisory of advisories) console.error(`${advisory.name}@${advisory.version}: ${advisory.id} ${advisory.source}`);
    process.exitCode = 1;
}
