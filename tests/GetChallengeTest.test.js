// SPDX-License-Identifier: GPL-3.0-or-later
// Fresh installation per test, as in JcardsimTestCase.java.
import { Hex } from "@workbench/card";
import { ISO7816, connectAndSelect, transmit, assertResponseOK, assertResponseStatus, assertResponseData, assertResponseLength } from "./junit-helpers.js";

const APPLET_AID = "D2760001240103040010000000000000";

QUnit.module("GetChallengeTest", hooks => {
  hooks.beforeEach(async function () { this.card = await connectAndSelect(APPLET_AID); });
  hooks.afterEach(async function () { if (this.card) await this.card.close(); });

  QUnit.test("getChallenge", async function (assert) {
    await assertResponseLength(assert, this.card, 16, "0084000010");
  });

  QUnit.test("getChallengeMaxLength", async function (assert) {
    await assertResponseLength(assert, this.card, 128, "0084000080");
  });

  QUnit.test("getChallengeOversize", async function (assert) {
    await assertResponseLength(assert, this.card, 128, "0084000081");
  });

  QUnit.test("getChallengeOversizeZero", async function (assert) {
    await assertResponseLength(assert, this.card, 128, "0084000000");
  });

  QUnit.test("getChallengeOversizeExtendedLength", async function (assert) {
    await assertResponseLength(assert, this.card, 128, "00840000001000");
  });
});
