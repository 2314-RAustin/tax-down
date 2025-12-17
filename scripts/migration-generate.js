const { execSync } = require('child_process');

const migrationName = process.argv[2];

if (!migrationName) {
  console.error('Error: Please provide a migration name');
  console.error('Usage: pnpm migration:generate <MigrationName>');
  process.exit(1);
}

const path = `src/core/database/migrations/${migrationName}`;

try {
  execSync(`pnpm typeorm migration:generate ${path}`, { stdio: 'inherit' });
} catch (error) {
  process.exit(1);
}
