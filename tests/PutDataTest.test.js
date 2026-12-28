// SPDX-License-Identifier: GPL-3.0-or-later
// Fresh installation per test, as in JcardsimTestCase.java.
import { Hex } from "@workbench/card";
import { ISO7816, connectAndSelect, transmit, assertResponseOK, assertResponseStatus, assertResponseData, assertResponseLength, admin, user } from "./junit-helpers.js";

const APPLET_AID = "D2760001240103040010000000000000";

QUnit.module("PutDataTest", hooks => {
  hooks.beforeEach(async function () { this.card = await connectAndSelect(APPLET_AID); });
  hooks.afterEach(async function () { if (this.card) await this.card.close(); });

  QUnit.test("nameWithoutAuth", async function (assert) {
    await assertResponseStatus(assert, this.card, ISO7816.SW_SECURITY_STATUS_NOT_SATISFIED, "00DA005B0548656C6C6F");
    await assertResponseData(assert, this.card, "", "00CA005B00");
  });

  QUnit.test("nameWithAuth", async function (assert) {
    await admin(assert, this.card);
    await assertResponseOK(assert, this.card, "00DA005B0548656C6C6F");
    await assertResponseData(assert, this.card, "48656C6C6F", "00CA005B00");
  });

  QUnit.test("nameWithUserAuth", async function (assert) {
    await assertResponseOK(assert, this.card, "0020008106313233343536");
    await assertResponseStatus(assert, this.card, ISO7816.SW_SECURITY_STATUS_NOT_SATISFIED, "00DA005B0548656C6C6F");
    await assertResponseOK(assert, this.card, "0020008206313233343536");
    await assertResponseStatus(assert, this.card, ISO7816.SW_SECURITY_STATUS_NOT_SATISFIED, "00DA005B0548656C6C6F");
  });

  QUnit.test("fingerprintWrongLength", async function (assert) {
    await admin(assert, this.card);
    await assertResponseStatus(assert, this.card, ISO7816.SW_WRONG_LENGTH, "00DA00C70100");
  });

  QUnit.test("fingerprint", async function (assert) {
    await admin(assert, this.card);
    await assertResponseOK(assert, this.card, "00DA00C71400112233445566778899AABBCCDDEEFF00112233");
  });

  QUnit.test("decryptionFingerprintSetAndGet", async function (assert) {
    await admin(assert, this.card);
    await assertResponseOK(assert, this.card, "00DA00C81400112233445566778899AABBCCDDEEFF00112233");
    await assertResponseData(assert, this.card, "000000000000000000000000000000000000000000112233445566778899AABBCCDDEEFF001122330000000000000000000000000000000000000000", "00CA00C500");
  });

  QUnit.test("privateDO0101", async function (assert) {
    await user(assert, this.card);
    await assertResponseOK(assert, this.card, "00DA010108001122334455667788");
  });

  QUnit.test("privateDO0102", async function (assert) {
    await admin(assert, this.card);
    await assertResponseOK(assert, this.card, "00DA010208001122334455667788");
  });

  QUnit.test("privateDO0103", async function (assert) {
    await user(assert, this.card);
    await assertResponseOK(assert, this.card, "00DA010308001122334455667788");
  });

  QUnit.test("privateDO0104", async function (assert) {
    await admin(assert, this.card);
    await assertResponseOK(assert, this.card, "00DA010408001122334455667788");
  });
});
