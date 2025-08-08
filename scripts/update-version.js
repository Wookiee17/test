const fs = require('fs');
const path = require('path');

// Get version from command line argument
const newVersion = process.argv[2];

if (!newVersion) {
  console.error('Please provide a version number (e.g., 1.0.0)');
  process.exit(1);
}

// Path to version file
const versionFilePath = path.join(__dirname, '../src/version.ts');

// Read current version file
fs.readFile(versionFilePath, 'utf8', (err, data) => {
  if (err) {
    console.error('Error reading version file:', err);
    process.exit(1);
  }

  // Update version in the file
  const updatedContent = data.replace(
    /version: '\d+\.\d+\.\d+',/,
    `version: '${newVersion}',`
  );

  // Write updated content back to file
  fs.writeFile(versionFilePath, updatedContent, 'utf8', (err) => {
    if (err) {
      console.error('Error writing version file:', err);
      process.exit(1);
    }
    console.log(`✅ Version updated to ${newVersion}`);
  });
});
