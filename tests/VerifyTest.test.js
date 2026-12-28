// SPDX-License-Identifier: GPL-3.0-or-later
// Fresh installation per test, as in JcardsimTestCase.java.
import { Hex } from "@workbench/card";
import { ISO7816, connectAndSelect, transmit, assertResponseOK, assertResponseStatus, assertResponseData, assertResponseLength } from "./junit-helpers.js";

const APPLET_AID = "D2760001240103040010000000000000";

QUnit.module("VerifyTest", hooks => {
  hooks.beforeEach(async function () { this.card = await connectAndSelect(APPLET_AID); });
  hooks.afterEach(async function () { if (this.card) await this.card.close(); });

  QUnit.test("defaultUserPIN", async function (assert) {
    await assertResponseStatus(assert, this.card, 0x9000, "0020008106313233343536");
  });

  QUnit.test("defaultUserCDSPIN", async function (assert) {
    await assertResponseStatus(assert, this.card, 0x9000, "0020008206313233343536");
  });

  QUnit.test("defaultAdminPIN", async function (assert) {
    await assertResponseStatus(assert, this.card, 0x9000, "00200083083132333435363738");
  });

  QUnit.test("defaultUserPINTries", async function (assert) {
    await assertResponseStatus(assert, this.card, 0x63c3, "0020008100");
  });

  QUnit.test("defaultUserCDSPINTries", async function (assert) {
    await assertResponseStatus(assert, this.card, 0x63c3, "0020008200");
  });

  QUnit.test("defaultAdminPINTries", async function (assert) {
    await assertResponseStatus(assert, this.card, 0x63c3, "0020008300");
  });
});
