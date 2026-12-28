// SPDX-License-Identifier: GPL-3.0-or-later
// Fresh installation per test, as in JcardsimTestCase.java.
import { Hex } from "@workbench/card";
import { ISO7816, connectAndSelect, transmit, assertResponseOK, assertResponseStatus, assertResponseData, assertResponseLength, admin, userCDS } from "./junit-helpers.js";

const APPLET_AID = "D2760001240103040010000000000000";

QUnit.module("PSOSignatureTest", hooks => {
  hooks.beforeEach(async function () { this.card = await connectAndSelect(APPLET_AID); });
  hooks.afterEach(async function () { if (this.card) await this.card.close(); });

  QUnit.test("generateSignature", async function (assert) {
    await admin(assert, this.card);
    await assertResponseOK(assert, this.card, "00478000000002B6000000");
    await userCDS(assert, this.card);
    await assertResponseOK(assert, this.card, "002A9E9A533051300D06096086480165030402030500044093BFAC45A3D9EC019536A9F60DAA246283EBA5EC892E09AFEA289B37D956A6C46D74F5ECE076A6EF392C7728045C1403F0C758C3BC01826E29697E8CF78A4B8E00");
  });

  QUnit.test("generateSignatureNoAuthentication", async function (assert) {
    await admin(assert, this.card);
    await assertResponseOK(assert, this.card, "00478000000002B6000000");
    await assertResponseStatus(assert, this.card, ISO7816.SW_SECURITY_STATUS_NOT_SATISFIED, "002A9E9A533051300D06096086480165030402030500044093BFAC45A3D9EC019536A9F60DAA246283EBA5EC892E09AFEA289B37D956A6C46D74F5ECE076A6EF392C7728045C1403F0C758C3BC01826E29697E8CF78A4B8E00");
  });
});
