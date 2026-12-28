// SPDX-License-Identifier: GPL-3.0-or-later
// Fresh installation per test, as in JcardsimTestCase.java.
import { Hex } from "@workbench/card";
import { ISO7816, connectAndSelect, transmit, assertResponseOK, assertResponseStatus, assertResponseData, assertResponseLength, admin, user } from "./junit-helpers.js";

const APPLET_AID = "D2760001240103040010000000000000";

QUnit.module("GetDataTest", hooks => {
  hooks.beforeEach(async function () { this.card = await connectAndSelect(APPLET_AID); });
  hooks.afterEach(async function () { if (this.card) await this.card.close(); });

  QUnit.test("defaultName", async function (assert) {
    await assertResponseData(assert, this.card, "", "00CA005B00");
  });

  QUnit.test("defaultSex", async function (assert) {
    await assertResponseData(assert, this.card, "30", "00CA5F3500");
  });

  QUnit.test("defaultLanguage", async function (assert) {
    await assertResponseData(assert, this.card, "656E", "00CA5F2D00");
  });

  QUnit.test("defaultUserPUKTries", async function (assert) {
    await assertResponseData(assert, this.card, "01404040030003", "00CA00C400");
  });

  QUnit.test("defaultURL", async function (assert) {
    await assertResponseData(assert, this.card, "", "00CA5F5000FFFE");
  });

  QUnit.test("defaultPrivateDO0101", async function (assert) {
    await assertResponseData(assert, this.card, "", "00CA010100FFFE");
  });

  QUnit.test("defaultPrivateDO0102", async function (assert) {
    await assertResponseData(assert, this.card, "", "00CA010200FFFE");
  });

  QUnit.test("defaultPrivateDO0103", async function (assert) {
    await user(assert, this.card);
    await assertResponseData(assert, this.card, "", "00CA010300FFFE");
  });

  QUnit.test("defaultPrivateDO0103NoAuthentication", async function (assert) {
    await assertResponseStatus(assert, this.card, ISO7816.SW_SECURITY_STATUS_NOT_SATISFIED, "00CA010300FFFE");
  });

  QUnit.test("defaultPrivateDO0104", async function (assert) {
    await admin(assert, this.card);
    await assertResponseData(assert, this.card, "", "00CA010400FFFE");
  });

  QUnit.test("defaultPrivateDO0104NoAuthentication", async function (assert) {
    await assertResponseStatus(assert, this.card, ISO7816.SW_SECURITY_STATUS_NOT_SATISFIED, "00CA010400FFFE");
  });

  QUnit.test("defaultPrivateDO0104UserAuthentication", async function (assert) {
    await user(assert, this.card);
    await assertResponseStatus(assert, this.card, ISO7816.SW_SECURITY_STATUS_NOT_SATISFIED, "00CA010400FFFE");
  });
});
