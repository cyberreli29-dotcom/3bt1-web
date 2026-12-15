import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { describe, it } from 'node:test';
import {
  maskTeacherDirectory,
  mintTeacherSessionToken,
  normalizeTeacherSubject,
  resolveTeacherEmailForLogin,
  sanitizeTeacherDirectory,
  verifyTeacherPasscode,
  verifyTeacherPasscodeAsync,
  verifyTeacherSessionToken,
} from './teacherPolicy.ts';

describe('teacherPolicy (Lehrer-Zugang)', () => {
  it('verifies all configured subjects and teacher passwords', () => {
    assert.equal(verifyTeacherPasscode('anatomie', 'Thialer'), 'Thialer');
    assert.equal(verifyTeacherPasscode('anatomie', ' thialer '), 'Thialer');
    assert.equal(verifyTeacherPasscode('chemie', 'Huber'), 'Huber');
    assert.equal(verifyTeacherPasscode('biologie', 'Covi'), 'Covi');
    assert.equal(verifyTeacherPasscode('biologie', 'Schaffler'), 'Schaffler');
    assert.equal(verifyTeacherPasscode('mathematik', 'Moro'), 'Moro');
    assert.equal(verifyTeacherPasscode('physik', 'Moro'), 'Moro');
    assert.equal(verifyTeacherPasscode('englisch', 'Yamal'), 'Yamal');
  });

  it('verifies teacher passwords asynchronously without blocking', async () => {
    assert.equal(await verifyTeacherPasscodeAsync('anatomie', 'Thialer'), 'Thialer');
    assert.equal(await verifyTeacherPasscodeAsync('biologie', 'Schaffler'), 'Schaffler');
    assert.equal(await verifyTeacherPasscodeAsync('mathematik', 'Moro'), 'Moro');
    assert.equal(await verifyTeacherPasscodeAsync('anatomie', 'Huber'), null);
  });

  it('rejects wrong subject-password combinations and invalid inputs', () => {
    assert.equal(verifyTeacherPasscode('anatomie', 'Huber'), null);
    assert.equal(verifyTeacherPasscode('chemie', 'Thialer'), null);
    assert.equal(verifyTeacherPasscode('biologie', 'Moro'), null);
    assert.equal(verifyTeacherPasscode('mathematik', 'Yamal'), null);
    assert.equal(verifyTeacherPasscode('physik', ''), null);
    assert.equal(verifyTeacherPasscode('englisch', 'wrong'), null);
  });

  it('normalizes chemistry and alias subject IDs cleanly', () => {
    assert.equal(normalizeTeacherSubject('org_chemie'), 'chemie');
    assert.equal(normalizeTeacherSubject('ana_chemie'), 'chemie');
    assert.equal(normalizeTeacherSubject('mathe'), 'mathematik');
    assert.equal(normalizeTeacherSubject('english'), 'englisch');
    assert.equal(normalizeTeacherSubject('unbekannt'), null);
  });

  it('requires adding an email once, supports sibling Moro reuse, and masks unauthenticated directory views', () => {
    const emptyDir = sanitizeTeacherDirectory({});
    const missing = resolveTeacherEmailForLogin(emptyDir, 'anatomie', '');
    assert.equal(missing.ok, false);

    const first = resolveTeacherEmailForLogin(emptyDir, 'anatomie', 'Thialer@Schule.DE');
    assert.deepEqual(first, { ok: true, email: 'thialer@schule.de' });

    const persistedDir = sanitizeTeacherDirectory({
      anatomie: {
        subject: 'anatomie',
        email: 'thialer@schule.de',
        teacherName: 'Thialer',
        updatedAtIso: '2026-12-15T07:00:00.000Z',
      },
      mathematik: {
        subject: 'mathematik',
        email: 'moro@schule.de',
        teacherName: 'Moro',
        updatedAtIso: '2026-12-15T07:00:00.000Z',
      },
    });
    const subsequent = resolveTeacherEmailForLogin(persistedDir, 'anatomie', '');
    assert.deepEqual(subsequent, { ok: true, email: 'thialer@schule.de' });

    const siblingResolved = resolveTeacherEmailForLogin(persistedDir, 'physik', '', true);
    assert.deepEqual(siblingResolved, { ok: true, email: 'moro@schule.de' });

    const masked = maskTeacherDirectory(persistedDir);
    assert.equal(masked.anatomie?.email, 'th***@schule.de');
    assert.equal(masked.mathematik?.email, 'mo***@schule.de');
  });

  it('mints and verifies signed teacher admin tokens and rejects tampering or expiry', () => {
    const secret = crypto.randomBytes(32);
    const now = 1_700_000_000_000;
    const { token, session } = mintTeacherSessionToken(
      { subject: 'anatomie', teacherName: 'Thialer', email: 'thialer@schule.de' },
      secret,
      now,
      60_000
    );
    assert.equal(session.uid, 'teacher_anatomie');

    const verified = verifyTeacherSessionToken(token, secret, now + 10_000);
    assert.equal(verified?.subject, 'anatomie');
    assert.equal(verified?.teacherName, 'Thialer');
    assert.equal(verified?.email, 'thialer@schule.de');

    // Tampered token rejected
    assert.equal(verifyTeacherSessionToken(`${token}x`, secret, now + 10_000), null);
    // Expired token rejected
    assert.equal(verifyTeacherSessionToken(token, secret, now + 61_000), null);
  });

  it('supports TEACHER_PASSCODES_JSON env override cleanly', () => {
    const override = JSON.stringify({ anatomie: 'NeuLehrkraft' });
    assert.equal(verifyTeacherPasscode('anatomie', 'NeuLehrkraft', override), 'NeuLehrkraft');
    assert.equal(verifyTeacherPasscode('anatomie', 'Thialer', override), null);
  });
});
