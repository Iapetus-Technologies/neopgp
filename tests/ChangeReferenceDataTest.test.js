// SPDX-License-Identifier: GPL-3.0-or-later
// Fresh installation per test, as in JcardsimTestCase.java.
import { Hex } from "@workbench/card";
import { ISO7816, connectAndSelect, transmit, assertResponseOK, assertResponseStatus, assertResponseData, assertResponseLength } from "./junit-helpers.js";

const APPLET_AID = "D2760001240103040010000000000000";

QUnit.module("ChangeReferenceDataTest", hooks => {
  hooks.beforeEach(async function () { this.card = await connectAndSelect(APPLET_AID); });
  hooks.afterEach(async function () { if (this.card) await this.card.close(); });

  QUnit.test("changeUserPIN", async function (assert) {
    await assertResponseOK(assert, this.card, "002400810D31323334353631323334353637");
  });

  QUnit.test("changeUserPINToLongAndTryShortOne", async function (assert) {
    await assertResponseOK(assert, this.card, "002400811D3132333435363132333435363738394041424344454647484950515253");
    await assertResponseStatus(assert, this.card, 0x6982, "002400810C313233343536313233343536");
  });
});
