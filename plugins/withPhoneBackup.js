// MindPin has no backup of its own and relies on the phone's (R8.2). This config plugin tells
// Android what to back up and when: only the database, and to the user's Google account only
// where the phone encrypts the backup with the user's screen lock before it is uploaded. A
// phone with no screen lock makes no cloud backup of MindPin. Moving to a new phone by cable
// or Wi-Fi during setup is allowed.
const fs = require('fs');
const path = require('path');

const { withAndroidManifest, withDangerousMod } = require('expo/config-plugins');

// expo-sqlite keeps the database in the app's files, under SQLite/.
const DATABASE = '<include domain="file" path="SQLite" />';

// Android 12 and later.
const DATA_EXTRACTION_RULES = `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
  <cloud-backup disableIfNoEncryptionCapabilities="true">
    ${DATABASE}
  </cloud-backup>
  <device-transfer>
    ${DATABASE}
  </device-transfer>
</data-extraction-rules>
`;

// Android 11 and earlier.
const FULL_BACKUP_CONTENT = `<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
  <include domain="file" path="SQLite" requireFlags="clientSideEncryption" />
</full-backup-content>
`;

function withBackupFiles(config) {
  return withDangerousMod(config, [
    'android',
    (modConfig) => {
      const xml = path.join(modConfig.modRequest.platformProjectRoot, 'app/src/main/res/xml');
      fs.mkdirSync(xml, { recursive: true });
      fs.writeFileSync(path.join(xml, 'mindpin_data_extraction_rules.xml'), DATA_EXTRACTION_RULES);
      fs.writeFileSync(path.join(xml, 'mindpin_backup_rules.xml'), FULL_BACKUP_CONTENT);
      return modConfig;
    },
  ]);
}

function withBackupManifest(config) {
  return withAndroidManifest(config, (modConfig) => {
    const application = modConfig.modResults.manifest.application?.[0];
    if (!application) throw new Error('withPhoneBackup: no <application> in AndroidManifest.xml');
    application.$['android:allowBackup'] = 'true';
    application.$['android:dataExtractionRules'] = '@xml/mindpin_data_extraction_rules';
    application.$['android:fullBackupContent'] = '@xml/mindpin_backup_rules';
    return modConfig;
  });
}

module.exports = function withPhoneBackup(config) {
  return withBackupManifest(withBackupFiles(config));
};
