// SPDX-License-Identifier: GPL-3.0-or-later
// Fresh installation per test, as in JcardsimTestCase.java.
import { Hex } from "@workbench/card";
import { NeoKey, ISO7816, connectAndSelect, transmit, assertResponseOK, assertResponseStatus, assertResponseData, assertResponseLength, admin, changeKey, user } from "./junit-helpers.js";

const APPLET_AID = "D2760001240103040010000000000000";

const req =
  "00 2A 80 86 48 A6 46 7F 49 43 86 41 04 16 42 70CB 1B E7 E2 13 0C" +
  " 35 4C B4 C3 B7 D1 92 B7 B6 47EB 5D B8 A2 F0 E2 1A 4A 88 3A 8B C" +
  "9 83 BE 1B E594 4E 51 29 13 A2 80 7E 3A 93 3E F3 28 FC F3 082A 3" +
  "A 8C 4A 77 8A C9 CB 54 9B 55 EF 83 00";

QUnit.module("PSODecipherTest", hooks => {
  hooks.beforeEach(async function () { this.card = await connectAndSelect(APPLET_AID); });
  hooks.afterEach(async function () { if (this.card) await this.card.close(); });

  QUnit.test("generateDecryptionKey", async function (assert) {
    await admin(assert, this.card);
    await assertResponseOK(assert, this.card, "00478000000002B8000000");
  });

  QUnit.test("decipherWithECKey", async function (assert) {
    await admin(assert, this.card);
    await changeKey(assert, this.card, NeoKey.DECRYPTION_KEY, NeoKey.ALGORITHM_ID_ECDH);
    await assertResponseOK(assert, this.card, "00478000000002B8000000");
    await user(assert, this.card);
    await assertResponseOK(assert, this.card, req);
  });

  QUnit.test("decipherWithECKeyNoAuthentication", async function (assert) {
    await admin(assert, this.card);
    await changeKey(assert, this.card, NeoKey.DECRYPTION_KEY, NeoKey.ALGORITHM_ID_ECDH);
    await assertResponseOK(assert, this.card, "00478000000002B8000000");
    await assertResponseStatus(assert, this.card, ISO7816.SW_SECURITY_STATUS_NOT_SATISFIED, req);
  });
});
