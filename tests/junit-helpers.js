// Shared helpers for JUnit tests converted to QUnit during Smart import.
import { Card, Hex } from "@workbench/card";

export const ISO7816 = Object.freeze({
  SW_NO_ERROR: 0x9000,
  SW_BYTES_REMAINING_00: 0x6100,
  SW_WRONG_LENGTH: 0x6700,
  SW_SECURITY_STATUS_NOT_SATISFIED: 0x6982,
  SW_FILE_INVALID: 0x6983,
  SW_DATA_INVALID: 0x6984,
  SW_CONDITIONS_NOT_SATISFIED: 0x6985,
  SW_COMMAND_NOT_ALLOWED: 0x6986,
  SW_APPLET_SELECT_FAILED: 0x6999,
  SW_WRONG_DATA: 0x6A80,
  SW_FUNC_NOT_SUPPORTED: 0x6A81,
  SW_FILE_NOT_FOUND: 0x6A82,
  SW_RECORD_NOT_FOUND: 0x6A83,
  SW_FILE_FULL: 0x6A84,
  SW_INCORRECT_P1P2: 0x6A86,
  SW_WRONG_P1P2: 0x6B00,
  SW_CORRECT_LENGTH_00: 0x6C00,
  SW_INS_NOT_SUPPORTED: 0x6D00,
  SW_CLA_NOT_SUPPORTED: 0x6E00,
  SW_UNKNOWN: 0x6F00,
});

export async function connectAndSelect(aid) {
  const card = await Card.connect();
  try {
    await card.reinstall();
    (await card.select(aid)).assertSW(0x9000);
    return card;
  } catch (error) {
    await card.close();
    throw error;
  }
}

export async function transmit(card, hex) {
  return card.transmit(Hex.decode(hex));
}

export async function assertResponseOK(assert, card, hex) {
  const res = await transmit(card, hex);
  assert.statusWord(res, 0x9000, `Expected 9000 for APDU ${hex.replace(/\s+/g, "").slice(0, 8)}`);
  return res;
}

export async function assertResponseStatus(assert, card, expectedSw, hex) {
  const res = await transmit(card, hex);
  const sw = expectedSw & 0xffff;
  assert.statusWord(res, sw, `Expected ${sw.toString(16).toUpperCase()} for APDU ${hex.replace(/\s+/g, "").slice(0, 8)}`);
  return res;
}

export async function assertResponseData(assert, card, expectedHex, hex) {
  const res = await transmit(card, hex);
  assert.statusWord(res, 0x9000, `Expected 9000 for APDU ${hex.replace(/\s+/g, "").slice(0, 8)}`);
  assert.strictEqual(Hex.encode(res.data), expectedHex.replace(/\s+/g, "").toUpperCase(), `Data for APDU ${hex.replace(/\s+/g, "").slice(0, 8)}`);
  return res;
}

export async function assertResponseLength(assert, card, expectedLength, hex) {
  const res = await transmit(card, hex);
  assert.statusWord(res, 0x9000, `Expected 9000 for APDU ${hex.replace(/\s+/g, "").slice(0, 8)}`);
  assert.responseLength(res, expectedLength, `Length for APDU ${hex.replace(/\s+/g, "").slice(0, 8)}`);
  return res;
}

export async function admin(assert, card) {
  await assertResponseOK(assert, card, "00200083 08 3132333435363738");
}

// NeoKey.java and JcardsimTestCase.changeKey
export const NeoKey = Object.freeze({
  SIGNATURE_KEY: 1, DECRYPTION_KEY: 2, AUTHENTICATION_KEY: 3,
  ALGORITHM_ID_RSA: 0x01, ALGORITHM_ID_ECDH: 0x12, ALGORITHM_ID_ECDSA: 0x13,
});

export async function changeKey(assert, card, keyRef, keyType) {
  const cmd = {
    [NeoKey.SIGNATURE_KEY]: "00DA00C1",
    [NeoKey.DECRYPTION_KEY]: "00DA00C2",
    [NeoKey.AUTHENTICATION_KEY]: "00DA00C3",
  }[keyRef];
  const attributes = {
    [NeoKey.ALGORITHM_ID_RSA]: "06 010800001100",
    [NeoKey.ALGORITHM_ID_ECDH]: "0A 122A8648CE3D030107FF",
    [NeoKey.ALGORITHM_ID_ECDSA]: "0A 132A8648CE3D030107FF",
  }[keyType];
  if (!cmd || !attributes) throw new Error("Unsupported key reference or algorithm");
  await assertResponseOK(assert, card, cmd + attributes);
}

export async function user(assert, card) {
  await assertResponseOK(assert, card, "00200082 06 313233343536");
}

export async function userCDS(assert, card) {
  await assertResponseOK(assert, card, "00200081 06 313233343536");
}
