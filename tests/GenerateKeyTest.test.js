// SPDX-License-Identifier: GPL-3.0-or-later
// Fresh installation per test, as in JcardsimTestCase.java.
import { Hex } from "@workbench/card";
import { ISO7816, connectAndSelect, transmit, assertResponseOK, assertResponseStatus, assertResponseData, assertResponseLength, admin } from "./junit-helpers.js";

const APPLET_AID = "D2760001240103040010000000000000";

QUnit.module("GenerateKeyTest", hooks => {
  hooks.beforeEach(async function () { this.card = await connectAndSelect(APPLET_AID); });
  hooks.afterEach(async function () { if (this.card) await this.card.close(); });

  QUnit.test("generateSignatureKey", async function (assert) {
    await admin(assert, this.card);
    await assertResponseOK(assert, this.card, "00478000000002B6000000");
  });

  QUnit.test("defaultResponseNoKey", async function (assert) {
    await assertResponseStatus(assert, this.card, 0x6a88, "00478100000002B800010E");
  });
});
